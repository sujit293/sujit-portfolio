import { useEffect, useState } from "react";
import fallback from "../../server/profile.json";

// Uses the Express API when available, otherwise the bundled copy.
export default function useProfile() {
  const [profile, setProfile] = useState(fallback);
  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setProfile)
      .catch(() => {});
  }, []);
  return profile;
}
