const STORAGE_KEY = "customBackground";

let customBackground = null;
let loadingPromise = null;

const listeners = new Set();

function notifyListeners() {
    listeners.forEach((listener) => {
        listener(customBackground);
    });
}

function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(
            "TaskManagerDB",
            1
        );

        request.onupgradeneeded = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains("backgrounds")) {
                db.createObjectStore("backgrounds");
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function saveFile(file) {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(
            "backgrounds",
            "readwrite"
        );

        transaction.objectStore("backgrounds").put(
            {
                file,
                type: file.type.startsWith("video/")
                    ? "video"
                    : "image",
                name: file.name,
            },
            STORAGE_KEY
        );

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

async function readFile() {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(
            "backgrounds",
            "readonly"
        );

        const request = transaction
            .objectStore("backgrounds")
            .get(STORAGE_KEY);

        request.onsuccess = () => {
            db.close();
            resolve(request.result || null);
        };

        request.onerror = () => {
            db.close();
            reject(request.error);
        };
    });
}

function createBackgroundUrl(data) {
    if (!data?.file) {
        return null;
    }

    return {
        url: URL.createObjectURL(data.file),
        type: data.type,
        name: data.name,
    };
}

export function getCustomBackground() {
    return customBackground;
}

export function subscribeCustomBackground(listener) {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
}

export async function loadCustomBackground() {
    if (loadingPromise) {
        return loadingPromise;
    }

    loadingPromise = (async () => {
        try {
            const data = await readFile();

            if (customBackground?.url) {
                URL.revokeObjectURL(customBackground.url);
            }

            customBackground = createBackgroundUrl(data);
            notifyListeners();

            return customBackground;
        } catch (error) {
            console.error(
                "Failed to load custom background:",
                error
            );

            return null;
        } finally {
            loadingPromise = null;
        }
    })();

    return loadingPromise;
}

export async function setCustomBackground(file) {
    if (!file) {
        return;
    }

    await saveFile(file);

    if (customBackground?.url) {
        URL.revokeObjectURL(customBackground.url);
    }

    customBackground = {
        url: URL.createObjectURL(file),
        type: file.type.startsWith("video/")
            ? "video"
            : "image",
        name: file.name,
    };

    notifyListeners();
}

export async function removeCustomBackground() {
    const db = await openDatabase();

    await new Promise((resolve, reject) => {
        const transaction = db.transaction(
            "backgrounds",
            "readwrite"
        );

        transaction.objectStore("backgrounds").delete(
            STORAGE_KEY
        );

        transaction.oncomplete = resolve;
        transaction.onerror = () => reject(transaction.error);
    });

    db.close();if (customBackground?.url) {
        URL.revokeObjectURL(customBackground.url);
    }

    customBackground = null;
    notifyListeners();
}