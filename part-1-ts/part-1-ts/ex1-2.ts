interface User {
 id: string;
 name: string;
 email?: string;
}
interface FetchOptions {
 maxRetries?: number;
 baseDelayMs?: number;
 fallbackUser?: User;
}
interface LogEntry {
 timestamp: Date;
 attempt: number;
 userId: string;
 success: boolean;
 error?: string;
}
// for this exercice, here's how I think of it : the idea is simple : I will fetch the user from the api, 
// and if the status is 404 I will return null as mentionned in the exercice and stop because the user doesn't exist really so no need for retries logic
//if the status is 500 then I will apply the retry logic with the exponential backkoff and check in every iteration if the max retiries are reached
// if one of the attempts is successful then I'll return the user with it's data fetched, else I will break and send the fallback user given in the exercice.
// I will also implement a helper function for the delay logic.
function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}
// for the logs I'm implementing also this function.
function logAttempt(logEntry: LogEntry): void {
    const { timestamp, attempt, userId, success, error } = logEntry;
    
}
async function fetchUserWithRetry( userId: string, options: FetchOptions = {} ): Promise<User| null> {
const { maxRetries = 3, baseDelayMs = 500, fallbackUser } = options;
const url = '/api/users';
// here I check if the user does not exist.
const res = await fetch(`${url}/${userId}`);
if (res.status === 404) {
    return null;
}
// and here I apply the retry logic with exponential backoff for 500 status code.
for (let i = 0; i <= maxRetries; i++) {
    const delayMs = baseDelayMs * Math.pow(2, i);
    await delay(delayMs);
    const res = await fetch(`${url}/${userId}`);
    if (res.ok) {
        const user: User = await res.json();
        return user;
    }
}
return fallbackUser || null;
}