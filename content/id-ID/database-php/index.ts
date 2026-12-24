import { readLessons } from "../js/kit";

const S = (label: string, url: string) => ({ label, url });
/** Halaman manual PHP. Kuncinya dipakai di baris judul materi. */
const MANUAL: Record<string, [string, string]> = {
  book: ["PDO", "book.pdo"], drivers: ["PDO drivers", "pdo.drivers"], mysqli: ["Choosing a MySQL API", "mysqlinfo.api.choosing"], connections: ["PDO connections", "pdo.connections"], construct: ["PDO::__construct", "pdo.construct"], connect: ["PDO::connect", "pdo.connect"], attributes: ["PDO::setAttribute", "pdo.setattribute"],
  query: ["PDO::query", "pdo.query"], fetch: ["PDOStatement::fetch", "pdostatement.fetch"], fetchall: ["PDOStatement::fetchAll", "pdostatement.fetchall"], fetchmodes: ["PDO fetch modes", "pdo.constants.fetch-modes"], prepared: ["Prepared statements", "pdo.prepared-statements"], prepare: ["PDO::prepare", "pdo.prepare"], execute: ["PDOStatement::execute", "pdostatement.execute"],
  bindvalue: ["PDOStatement::bindValue", "pdostatement.bindvalue"], bindparam: ["PDOStatement::bindParam", "pdostatement.bindparam"], lastinsertid: ["PDO::lastInsertId", "pdo.lastinsertid"], exec: ["PDO::exec", "pdo.exec"], rowcount: ["PDOStatement::rowCount", "pdostatement.rowcount"], errorhandling: ["PDO errors and error handling", "pdo.error-handling"], pdoexception: ["PDOException", "class.pdoexception"],
  transactions: ["PDO transactions", "pdo.transactions"], begintransaction: ["PDO::beginTransaction", "pdo.begintransaction"], rollback: ["PDO::rollBack", "pdo.rollback"], classes: ["Constructors", "language.oop5.decon"], httpbuild: ["http_build_query", "function.http-build-query"], buffered: ["Buffered and unbuffered queries", "mysqlinfo.concepts.buffering"], mysqlclass: ["Pdo\\Mysql", "class.pdo-mysql"], generators: ["Generators", "language.generators.overview"], sqlitedriver: ["PDO SQLite driver", "ref.pdo-sqlite"],
  passwordhash: ["password_hash", "function.password-hash"], regenerate: ["session_regenerate_id", "function.session-regenerate-id"], jsonencode: ["json_encode", "function.json-encode"], phpinput: ["php:// wrappers", "wrappers.php"], escape: ["htmlspecialchars", "function.htmlspecialchars"], sessions: ["Sessions", "book.session"],
};
const mysql = (label: string, page: string) => S(`MySQL 9.7: ${label}`, `https://dev.mysql.com/doc/refman/9.7/en/${page}.html`);
const owasp = (label: string, page: string) => S(`OWASP: ${label}`, `https://cheatsheetseries.owasp.org/cheatsheets/${page}_Cheat_Sheet.html`);
const SOURCES = {
  ...Object.fromEntries(Object.entries(MANUAL).map(([key, [label, page]]) => [key, S(`PHP: ${label}`, `https://www.php.net/manual/en/${page}.php`)])),
  limitopt: mysql("LIMIT query optimization", "limit-optimization"), joindoc: mysql("JOIN", "join"), altertable: mysql("ALTER TABLE", "alter-table"), errref: S("MySQL 9.7: Server error reference", "https://dev.mysql.com/doc/mysql-errors/9.7/en/server-error-reference.html"),
  owaspsqli: owasp("SQL Injection Prevention", "SQL_Injection_Prevention"), owaspauth: owasp("Authentication", "Authentication"), owaspidor: owasp("Insecure Direct Object Reference Prevention", "Insecure_Direct_Object_Reference_Prevention"), owaspcsrf: owasp("Cross-Site Request Forgery Prevention", "Cross-Site_Request_Forgery_Prevention"), owaspdb: owasp("Database Security", "Database_Security"),
  mdnstatus: S("MDN: HTTP response status codes", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status"), phpunit: S("PHPUnit 13: Fixtures", "https://docs.phpunit.de/en/13.0/fixtures.html"),
};

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
/** Nama file menentukan urutan belajar. */
export const databasePhpLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "backend", lang: "php", level: /0[1235]/.test(name) ? "beginner" : "intermediate", category: "database-php" }, SOURCES));
