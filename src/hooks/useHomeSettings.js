import { useState, useEffect } from "react";
import { apiFetch } from "../utils/api";

// Default home settings to prevent blocking
const DEFAULT_HOME_SETTINGS = {
  sliderImages: [],
  sliderHeading: "LONAVALA",
  sliderSubheading: "The Arboreal Resort",
  sliderDescription: "Tucked away in the untouched forests of the Western Ghats, The Arboreal Resort is an eco-luxury retreat overlooking the serene Pawna Lake.",
  accommodations: [],
  heroVideoUrl: "",
  heroPosterUrl: "",
};

// Shared module-level cache to prevent duplicate /home fetches
let homeSettingsCache = DEFAULT_HOME_SETTINGS;
let homeSettingsPromise = null;

export const useHomeSettings = () => {
  // Start with defaults immediately (non-blocking)
  const [settings, setSettings] = useState(homeSettingsCache);
  const [loading, setLoading] = useState(false); // Start as false since we have defaults
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const fetchSettingsOnce = async () => {
      // Reuse in-flight fetch if one already exists
      if (homeSettingsPromise) {
        return homeSettingsPromise;
      }

      homeSettingsPromise = (async () => {
        const data = await apiFetch("/home");
        if (data.success && data.settings) {
          homeSettingsCache = data.settings;
          return data.settings;
        }
        return homeSettingsCache;
      })();

      try {
        const resolvedSettings = await homeSettingsPromise;
        return resolvedSettings;
      } catch (err) {
        // Reset promise so future attempts can retry on failure
        homeSettingsPromise = null;
        throw err;
      }
    };

    // If we already have non-default cached settings, use them immediately
    if (homeSettingsCache !== DEFAULT_HOME_SETTINGS && mounted) {
      setSettings(homeSettingsCache);
      return () => {
        mounted = false;
      };
    }

    const run = async () => {
      try {
        setLoading(true);
        const resolvedSettings = await fetchSettingsOnce();
        if (mounted) {
          requestAnimationFrame(() => {
            setSettings(resolvedSettings);
          });
        }
      } catch (err) {
        console.error("Failed to fetch home settings:", err);
        if (mounted) {
          setError(err.message || "Failed to fetch home settings");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    run();

    return () => {
      mounted = false;
    };
  }, []);

  return { settings, loading, error };
};


