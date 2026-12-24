import express from "express";
import * as zod from "zod";

/* Paket npm asli yang berjalan di atas tiruan modul Node.js. Hanya dimuat jika kodenya memakai salah satunya. */
Object.assign(((globalThis as unknown as Record<string, unknown>).__packages ??= {}) as object, { express, zod });
