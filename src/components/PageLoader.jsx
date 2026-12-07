export default function PageLoader() {
    return (
        <div
            className="flex-1 flex flex-col items-center justify-center gap-4 py-16 min-h-[55vh]"
            role="status"
            aria-live="polite"
            aria-label="جارٍ التحميل"
        >
            <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-4 border-orange-100" />
                <div className="absolute inset-0 rounded-full border-4 border-[#f97316] border-t-transparent animate-spin" />
            </div>
            <p className="text-sm text-slate-500 font-changa">جارٍ التحميل…</p>
            <span className="sr-only">Loading</span>
        </div>
    );
}
