// expo-sqlite/kv-store'un test sahtesi: Supabase oturum deposu. Testler sunucuya gitmez.
const memory = new Map();
module.exports = {
  __esModule: true,
  default: {
    getItem: async (key) => (memory.has(key) ? memory.get(key) : null),
    setItem: async (key, value) => void memory.set(key, value),
    removeItem: async (key) => void memory.delete(key),
  },
};
