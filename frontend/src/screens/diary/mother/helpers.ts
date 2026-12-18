export const nowTime = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export const newId = () => `${Date.now()}-${Math.floor(Math.random() * 1000)}`;