/* Berjalan di dalam iframe terisolasi: menerima program dari aplikasi, lalu menjalankannya sebagai skrip blob. */
addEventListener("message", (event) => {
  if (event.source !== parent || typeof event.data?.program !== "string") return;
  const script = document.createElement("script");
  script.src = URL.createObjectURL(new Blob([event.data.program], { type: "text/javascript" }));
  script.onload = script.onerror = () => { URL.revokeObjectURL(script.src); script.remove(); };
  document.head.append(script);
}, { once: true });
parent.postMessage({ ready: true }, "*");
