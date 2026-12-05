/**
 * Run the given async function, retrying with a linear backoff when it throws.
 */
async function retry(fn, { attempts = 3, delay = 2000, onRetry = () => {} } = {}) {
    for (let attempt = 1; ; attempt++) {
        try {
            return await fn()
        }
        catch (e) {
            if (attempt >= attempts) {
                throw e
            }
            onRetry(e, attempt)
            await new Promise(resolve => setTimeout(resolve, delay * attempt))
        }
    }
}

module.exports = { retry }
