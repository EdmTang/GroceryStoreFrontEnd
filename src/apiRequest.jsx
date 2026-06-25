export default async function apiRequest(url = '', optionsObj = null) {
    try {
        const response = await fetch(url, optionsObj);
        if (!response.ok) {
            throw new Error('Please reload the app');
        }
        return null;
    } catch (err) {
        return err?.message || String(err);
    }
}