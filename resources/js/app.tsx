import '../css/app.css';

import { createInertiaApp, usePoll } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { route as routeFn } from 'ziggy-js';
import FlashToast from './components/flash-toast';
import { initializeTheme } from './hooks/use-appearance';

declare global {
    const route: typeof routeFn;
}

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

        function PollingApp() {
            usePoll(30_000);

            return (
                <App {...props}>
                    {({ Component, key, props: pageProps }) => (
                        <>
                            <Component key={key} {...pageProps} />
                            <FlashToast />
                        </>
                    )}
                </App>
            );
        }

        root.render(<PollingApp />);
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
