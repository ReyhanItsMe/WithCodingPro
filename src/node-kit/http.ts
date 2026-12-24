import { Buffer } from "buffer";
import { EventEmitter } from "events";
import { Readable, Writable } from "readable-stream";

/* Server HTTP tiruan. Tidak ada jaringan: `fetch` ke localhost langsung diteruskan ke server di program yang sama. */
export const STATUS_CODES: Record<number, string> = {
  100: "Continue", 101: "Switching Protocols", 200: "OK", 201: "Created", 202: "Accepted", 204: "No Content", 206: "Partial Content", 301: "Moved Permanently", 302: "Found", 303: "See Other", 304: "Not Modified", 307: "Temporary Redirect", 308: "Permanent Redirect",
  400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 405: "Method Not Allowed", 406: "Not Acceptable", 408: "Request Timeout", 409: "Conflict", 410: "Gone", 412: "Precondition Failed", 413: "Payload Too Large", 415: "Unsupported Media Type", 418: "I'm a Teapot", 422: "Unprocessable Entity", 429: "Too Many Requests",
  500: "Internal Server Error", 501: "Not Implemented", 502: "Bad Gateway", 503: "Service Unavailable", 504: "Gateway Timeout",
};
export const METHODS = ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"];

type Head = Record<string, string | string[]>;
interface Wire { head: (status: number, text: string, headers: Head) => void; data: (chunk: Uint8Array) => void; end: () => void }

export class IncomingMessage extends Readable {
  httpVersion = "1.1"; httpVersionMajor = 1; httpVersionMinor = 1; complete = false;
  method = "GET"; url = "/"; headers: Record<string, string> = {}; rawHeaders: string[] = [];
  socket = Object.assign(new EventEmitter(), { remoteAddress: "::1", encrypted: false, readable: true, writable: true, destroy() {} });
  get connection() { return this.socket; }
  get headersDistinct() { return Object.fromEntries(Object.entries(this.headers).map(([k, v]) => [k, [v]])); }
  _read() {}
}
export class ServerResponse extends Writable {
  statusCode = 200; statusMessage = ""; headersSent = false; finished = false; sendDate = true;
  req?: IncomingMessage; socket: unknown = null;
  _heads = new Map<string, [string, string | string[]]>();
  _wire?: Wire; _bare = false;
  setHeader(name: string, value: unknown) {
    if (this.headersSent) throw Object.assign(new Error("Cannot set headers after they are sent to the client"), { code: "ERR_HTTP_HEADERS_SENT" });
    if (value === undefined) throw Object.assign(new TypeError(`Invalid value "undefined" for header "${name}"`), { code: "ERR_HTTP_INVALID_HEADER_VALUE" });
    this._heads.set(name.toLowerCase(), [name, Array.isArray(value) ? value.map(String) : String(value)]);
    return this;
  }
  appendHeader(name: string, value: string) { const old = this.getHeader(name); return this.setHeader(name, old === undefined ? value : [old, value].flat()); }
  getHeader(name: string) { return this._heads.get(name.toLowerCase())?.[1]; }
  hasHeader(name: string) { return this._heads.has(name.toLowerCase()); }
  removeHeader(name: string) { this._heads.delete(name.toLowerCase()); }
  getHeaderNames() { return [...this._heads.keys()]; }
  getHeaders() { return Object.fromEntries([...this._heads].map(([k, [, v]]) => [k, v])); }
  writeHead(status: number, a?: string | object, b?: object) {
    if (this.headersSent) throw Object.assign(new Error("Cannot write headers after they are sent to the client"), { code: "ERR_HTTP_HEADERS_SENT" });
    this.statusCode = status;
    if (typeof a === "string") this.statusMessage = a;
    for (const [k, v] of Object.entries((typeof a === "object" ? a : b) ?? {})) this.setHeader(k, v);
    // Header baru benar-benar dikirim bersama isi pertama, tetapi sejak titik ini tidak boleh diubah.
    this.headersSent = true;
    return this;
  }
  flushHeaders() { this._send(); }
  _sent = false;
  _send() {
    if (this._sent) return;
    this._sent = true;
    this.headersSent = true;
    this._wire?.head(this.statusCode, this.statusMessage || STATUS_CODES[this.statusCode] || "unknown", this.getHeaders());
  }
  _write(chunk: Uint8Array | string, enc: string, done: () => void) { this._send(); if (!this._bare) this._wire?.data(typeof chunk === "string" ? Buffer.from(chunk, enc as BufferEncoding) : chunk); done(); }
  end(...args: unknown[]) {
    const chunk = typeof args[0] === "function" ? undefined : args[0] as string | Uint8Array | undefined;
    if (!this._sent && !this.hasHeader("transfer-encoding") && !this.hasHeader("content-length") && !this.headersSent) this._heads.set("content-length", ["Content-Length", String(chunk ? Buffer.byteLength(chunk as string) : 0)]);
    this.finished = true;
    return (super.end as (...x: unknown[]) => this)(...args);
  }
  /** `finish` di server terjadi sebelum pembaca menerima akhir isinya. */
  _final(done: () => void) { this._send(); done(); setTimeout(() => { this._wire?.end(); }, 0); }
}

type Handler = (req: IncomingMessage, res: ServerResponse) => void;
const servers = new Map<number, Server>();
let free = 49500;
const live = new Set<() => void>();

export class Server extends EventEmitter {
  listening = false; port = 0; requestTimeout = 300000; headersTimeout = 60000; keepAliveTimeout = 5000; busy = 0; idle?: () => void;
  constructor(options?: object | Handler, handler?: Handler) { super(); const h = typeof options === "function" ? options as Handler : handler; if (h) this.on("request", h as never); }
  listen(...args: unknown[]) {
    const done = args.find((x) => typeof x === "function") as (() => void) | undefined;
    const first = args[0];
    const wanted = Number(typeof first === "object" && first ? (first as { port?: number }).port : typeof first === "function" ? 0 : first ?? 0);
    if (!(wanted >= 0 && wanted < 65536)) throw Object.assign(new RangeError(`options.port should be >= 0 and < 65536. Received type number (${wanted}).`), { code: "ERR_SOCKET_BAD_PORT" });
    if (done) this.once("listening", done);
    this.port = wanted || free++;
    if (servers.has(this.port)) {
      const error = Object.assign(new Error(`listen EADDRINUSE: address already in use :::${this.port}`), { code: "EADDRINUSE", errno: -98, syscall: "listen", address: "::", port: this.port });
      setTimeout(() => { this.emit("error", error); }, 0);
      return this;
    }
    servers.set(this.port, this);
    setTimeout(() => { this.listening = true; this.emit("listening"); }, 0);
    return this;
  }
  address() { return this.port ? { address: "::", family: "IPv6", port: this.port } : null; }
  close(done?: (error?: Error) => void) {
    servers.delete(this.port);
    this.listening = false;
    const finish = () => { this.idle = undefined; setTimeout(() => { this.emit("close"); done?.(); }, 0); };
    if (this.busy) this.idle = finish; else finish();
    return this;
  }
  closeAllConnections() { for (const stop of live) stop(); }
  closeIdleConnections() {}
  setTimeout() { return this; }
  ref() { return this; }
  unref() { return this; }
  [Symbol.asyncDispose]() { return new Promise<void>((done) => { this.close(() => done()); }); }
}
export const createServer = (options?: object | Handler, handler?: Handler) => new Server(options, handler);

/** `fetch` untuk localhost. Alamat lain diteruskan ke layanan tiruan aplikasi. */
export const localFetch = (other: typeof fetch): typeof fetch => (input, init = {}) => {
  const from = typeof input === "object" && "url" in input ? input : undefined;
  const text = from ? from.url : String(input);
  if (!/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])[:/]?/.test(text)) return /^https?:/.test(text) ? Promise.reject(Object.assign(new TypeError("fetch failed"), { cause: Object.assign(new Error(`getaddrinfo ENOTFOUND ${new URL(text).hostname}`), { code: "ENOTFOUND", syscall: "getaddrinfo" }) })) : other(input, init);
  const url = new URL(text);
  const signal = init.signal ?? undefined;
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason as Error);
    const server = servers.get(Number(url.port || 80));
    if (!server) return setTimeout(() => reject(Object.assign(new TypeError("fetch failed"), { cause: Object.assign(new Error(`connect ECONNREFUSED 127.0.0.1:${url.port}`), { code: "ECONNREFUSED", syscall: "connect" }) })), 5);
    const method = (init.method ?? "GET").toUpperCase();
    const send = async () => {
      const body = init.body == null ? undefined : new Response(init.body);
      const data = body ? new Uint8Array(await body.arrayBuffer()) : undefined;
      const heads = new Headers(init.headers);
      const type = body?.headers.get("content-type") ?? (typeof init.body === "string" ? "text/plain;charset=UTF-8" : null);
      if (type && !heads.has("content-type")) heads.set("content-type", type);
      const req = new IncomingMessage();
      const add = (k: string, v: string) => { req.headers[k] = v; req.rawHeaders.push(k, v); };
      add("host", url.host);
      add("connection", "keep-alive");
      heads.forEach((v, k) => add(k, v));
      if (!req.headers.accept) add("accept", "*/*");
      if (!req.headers["user-agent"]) add("user-agent", "node");
      if (data) add("content-length", String(data.length));
      Object.assign(req, { method, url: url.pathname + url.search });
      const res = new ServerResponse();
      res.req = req;
      res.socket = req.socket;
      res._bare = method === "HEAD";
      server.busy++;
      let over = false;
      const settle = () => { if (over) return; over = true; live.delete(cut); server.busy--; if (!server.busy) server.idle?.(); };
      let push: ReadableStreamDefaultController<Uint8Array> | undefined;
      const cut = () => { settle(); req.destroy(); res.destroy(); try { push?.error(new TypeError("terminated")); } catch { /* sudah selesai */ } reject(new TypeError("fetch failed")); };
      live.add(cut);
      const stop = () => { settle(); try { push?.error(signal?.reason); } catch { /* sudah selesai */ } reject(signal?.reason as Error); req.emit("aborted"); req.emit("close"); res.destroy(); };
      signal?.addEventListener("abort", stop);
      res.on("close", settle);
      res._wire = {
        head: (status, statusText, headers) => {
          const out = new Headers();
          for (const [k, v] of Object.entries(headers)) for (const x of [v].flat()) out.append(k, x);
          out.append("Date", new Date().toUTCString());
          const none = method === "HEAD" || status === 204 || status === 304;
          const stream = none ? null : new ReadableStream<Uint8Array>({ start: (c) => { push = c; }, cancel: () => { settle(); res.destroy(); } });
          const reply = new Response(stream, { status, statusText, headers: out });
          const to = out.get("location");
          if (to && status >= 300 && status < 400 && init.redirect !== "manual") {
            if (init.redirect === "error") reject(new TypeError("fetch failed"));
            else { settle(); const keep = status === 307 || status === 308; resolve(localFetch(other)(new URL(to, url), keep ? init : { ...init, method: "GET", body: undefined }).then((r) => { Object.defineProperty(r, "redirected", { value: true }); return r; })); }
            return;
          }
          // Browser membuang `Set-Cookie` dari `Response`, sedangkan Node.js tidak.
          Object.defineProperties(reply, { headers: { value: out }, url: { value: String(url) }, json: { value: async () => JSON.parse(await reply.text()) as unknown } });
          resolve(reply);
        },
        data: (chunk) => { try { push?.enqueue(new Uint8Array(chunk)); } catch { /* pembaca sudah pergi */ } },
        end: () => { signal?.removeEventListener("abort", stop); try { push?.close(); } catch { /* pembaca sudah pergi */ } },
      };
      if (data) req.push(Buffer.from(data));
      req.push(null);
      req.complete = true;
      if (!server.listenerCount("request")) return;
      try { server.emit("request", req, res); } catch (error) { cut(); throw error; }
    };
    setTimeout(() => { send().catch((error: unknown) => { setTimeout(() => { throw error; }, 0); }); }, 0);
  });
};
