import Sidebar from '../../components/Sidebar';

export default function SettingsLayout({ children }) {
    return (
        <div className="min-h-screen w-full">
            <Sidebar />
            <main className="ml-64 w-auto">
                {children}
            </main>
        </div>
    );
}
