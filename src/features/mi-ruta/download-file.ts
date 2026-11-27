export const downloadFile = (url: string, filename: string) => {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);

  try {
    link.click();
  } catch {
    // The visible file link remains available if downloading is blocked.
  } finally {
    link.remove();
  }
};
