import { useEffect, useState } from "react";
import Site from "./Site";
import Admin from "./Admin";

// Скрытый адрес панели управления (измените токен на свой)
const ADMIN_HASH = "#panel-7f3a9c2e1b8d";

export default function App() {
  const [hash, setHash] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.hash : "",
  );

  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  if (hash === ADMIN_HASH) return <Admin />;
  return <Site />;
}
