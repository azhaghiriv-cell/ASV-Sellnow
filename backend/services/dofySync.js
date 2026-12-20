/**
 * Fetches live variant names and exact MaximumValue rates from dofy.in's public master API.
 */
export async function fetchLiveVariantsFromDofy(enumName) {
  if (!enumName) return [];
  const encoded = encodeURIComponent(enumName);
  const url = `https://dofy.in/v1/master/GetModelVariantBySeriesModelName/${encoded}/2`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return [];
    const rows = await res.json();
    if (!Array.isArray(rows)) return [];

    return rows
      .filter((v) => v.DisplayInList !== false && Number(v.MaximumValue) > 0)
      .map((v) => ({
        externalId: v.Id,
        label: (v.Name || 'Standard').trim(),
        slug: (v.Name || 'standard')
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, ''),
        baseMaxPrice: Number(v.MaximumValue),
      }));
  } catch (err) {
    console.warn(`Live variant sync failed for ${enumName}:`, err.message);
    return [];
  } finally {
    clearTimeout(timeout);
  }
}
