export default async function apiRequest(url = '', optionsObj = null) {
    

    try {
        const response = await fetch(url, optionsObj);
        if (!response.ok) {
            console.log(response);
            throw new Error('Please reload the app');
        }

        if (response.status === 204) {
            return null;
        }

        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
            return await response.json();
        }

        return response;
    } catch (err) {
        return err?.message || String(err);
    }
}