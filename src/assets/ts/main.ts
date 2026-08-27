export function initialize(): void {
    const app = document.querySelector<HTMLElement>("[data-app]");

    if (app) {
        app.dataset.initialized = "true";
    }
}

initialize();
