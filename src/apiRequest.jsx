export default async function apiRequest(url = '', optionsObj = null) {
    try {
        const response = await fetch(url, optionsObj);
        const contentType = response.headers.get('content-type') || '';
        const isJson = contentType.includes('application/json');

        if (response.status === 204) {
            return { ok: response.ok, status: response.status, data: null };
        }

        const payload = isJson ? await response.json() : await response.text();

        if (!response.ok) {
            return {
                ok: false,
                status: response.status,
                data: payload,
                message: payload?.message || payload || 'Please reload the app'
            };
        }

        return {
            ok: true,
            status: response.status,
            data: payload
        };
    } catch (err) {
        return {
            ok: false,
            status: 0,
            data: null,
            message: err?.message || String(err)
        };
    }
}