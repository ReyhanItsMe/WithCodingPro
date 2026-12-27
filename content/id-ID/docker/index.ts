import { readLessons } from "../js/kit";

const S = (label: string, url: string) => ({ label, url });

const SOURCES = {
  "dk-mulai": S("Docker: Get started", "https://docs.docker.com/get-started/"),
  "dk-dockerfile": S("Docker: Dockerfile concepts", "https://docs.docker.com/build/concepts/dockerfile/"),
  "dk-compose": S("Docker Compose documentation", "https://docs.docker.com/compose/"),
  "dk-container": S("Docker: What is a container?", "https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/"),
  "dk-volumes": S("Docker: Volumes", "https://docs.docker.com/storage/volumes/"),
  "dk-network": S("Docker: Networking overview", "https://docs.docker.com/network/"),
  "dk-multi": S("Docker: Multi-stage builds", "https://docs.docker.com/build/building/multi-stage/"),
  "dk-cache": S("Docker: Build cache", "https://docs.docker.com/build/cache/"),
  "dk-best": S("Docker: Dockerfile best practices", "https://docs.docker.com/build/building/best-practices/"),
};

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
export const dockerLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "devops", lang: "dockerfile", level: "beginner", category: "docker" }, SOURCES));
