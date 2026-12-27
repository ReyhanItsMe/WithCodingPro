import { readLessons } from "../js/kit";

const S = (label: string, url: string) => ({ label, url });
const laravel = (label: string, page: string) => S(`Laravel 13: ${label}`, `https://laravel.com/docs/13.x/${page}`);

const SOURCES = {
  "lv-install": laravel("Installation", "installation"),
  "lv-routing": laravel("Routing", "routing"),
  "lv-controllers": laravel("Controllers", "controllers"),
  "lv-migrations": laravel("Migrations", "migrations"),
  "lv-eloquent": laravel("Eloquent", "eloquent"),
  "lv-validation": laravel("Validation", "validation"),
  "lv-blade": laravel("Blade", "blade"),
  "lv-testing": laravel("Testing", "testing"),
  "lv-env": laravel("Configuration", "configuration"),
  "lv-queries": laravel("Query Builder", "queries"),
  "lv-pagination": laravel("Pagination", "pagination"),
  "lv-collections": laravel("Collections", "collections"),
  "lv-csrf": laravel("CSRF Protection", "csrf"),
  "lv-seeding": laravel("Seeding", "seeding"),
  "lv-factories": laravel("Factories", "eloquent-factories"),
  "lv-filesystem": laravel("File Storage", "filesystem"),
  "lv-artisan": laravel("Artisan Console", "artisan"),
  "lv-responses": laravel("Responses", "responses"),
  "lv-resources": laravel("API Resources", "eloquent-resources"),
  "lv-auth": laravel("Authentication", "authentication"),
};

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
export const laravelLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "fullstack", lang: "php", level: "beginner", category: "laravel" }, SOURCES));
