import Sidebar from '../../components/Sidebar';

export default function SettingsLayout({ children }) {
    return (
        <>
            <Sidebar />
            <main className="flex-1 overflow-auto">
                {children}
            </main>
        </>
    );
}
