function canUseStorage(storage) {
  try {
    const k = "__test__";
    storage.setItem(k, "1");
    storage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

const session = typeof window !== "undefined" && canUseStorage(window.sessionStorage) ? window.sessionStorage : null;

export const safeStorage = {
  getString(key, fallback = null) {
    if (!session) return fallback;
    const v = session.getItem(key);
    return v ?? fallback;
  },
  setString(key, value) {
    if (!session) return;
    session.setItem(key, String(value));
  },
  remove(key) {
    if (!session) return;
    session.removeItem(key);
  },
  getBool(key, fallback = false) {
    const v = this.getString(key, null);
    if (v === null) return fallback;
    return v === "true";
  },
  setBool(key, value) {
    this.setString(key, value ? "true" : "false");
  }
};

