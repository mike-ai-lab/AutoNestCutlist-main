import React, { useEffect, useRef, useState } from 'react';

interface PdfViewerProps {
    blob: Blob;
}

export const PdfViewer: React.FC<PdfViewerProps> = ({ blob }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [pdfDoc, setPdfDoc] = useState<any>(null);
    const [pageNum, setPageNum] = useState(1);
    const [pageCount, setPageCount] = useState(0);
    const [scale, setScale] = useState(1.5);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;

        const initPdf = async () => {
            if (!isMounted) return;
            setLoading(true);
            setError(null);
            
            try {
                // Dynamic import to prevent top-level initialization errors
                const pdfjsLib = await import('pdfjs-dist');
                const pdfjs = (pdfjsLib as any).default || pdfjsLib;

                if (!pdfjs) {
                    throw new Error("PDF.js library failed to load");
                }

                // Safely set worker source
                if (pdfjs.GlobalWorkerOptions) {
                    pdfjs.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@3.11.174/build/pdf.worker.min.js`;
                }

                const arrayBuffer = await blob.arrayBuffer();
                const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
                const doc = await loadingTask.promise;
                
                if (isMounted) {
                    setPdfDoc(doc);
                    setPageCount(doc.numPages);
                    setPageNum(1);
                    setLoading(false);
                }
            } catch (err: any) {
                console.error("PDF Load Error", err);
                if (isMounted) {
                    setError(err.message || "Failed to load PDF. It might be corrupted or password protected.");
                    setLoading(false);
                }
            }
        };

        if (blob) {
            initPdf();
        }

        return () => {
            isMounted = false;
        };
    }, [blob]);

    useEffect(() => {
        let isMounted = true;
        let renderTask: any = null;

        const renderPage = async () => {
            if (!pdfDoc || !canvasRef.current) return;

            try {
                const page = await pdfDoc.getPage(pageNum);
                const viewport = page.getViewport({ scale });
                
                if (!isMounted || !canvasRef.current) return;

                const canvas = canvasRef.current;
                const context = canvas.getContext('2d');

                if (context) {
                    canvas.height = viewport.height;
                    canvas.width = viewport.width;

                    const renderContext = {
                        canvasContext: context,
                        viewport: viewport,
                    };
                    
                    // Store the render task so we can cancel it if needed
                    renderTask = page.render(renderContext);
                    await renderTask.promise;
                }
            } catch (err: any) {
                // Ignore cancellation errors
                if (err?.name !== 'RenderingCancelledException') {
                    console.error("Page Render Error", err);
                }
            }
        };

        renderPage();

        return () => {
            isMounted = false;
            if (renderTask) {
                renderTask.cancel();
            }
        };
    }, [pdfDoc, pageNum, scale]);

    if (loading) return <div className="flex items-center justify-center h-full text-slate-400">Loading Document...</div>;
    if (error) return <div className="flex items-center justify-center h-full text-red-500 text-center p-4">{error}</div>;

    return (
        <div className="flex flex-col h-full bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
            {/* Toolbar */}
            <div className="flex justify-between items-center p-2 bg-white border-b border-slate-200 shadow-sm z-10">
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => setPageNum(p => Math.max(1, p - 1))}
                        disabled={pageNum <= 1}
                        className="p-1 hover:bg-slate-100 rounded disabled:opacity-30"
                    >
                        <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <span className="text-sm font-medium text-slate-600">
                        Page {pageNum} of {pageCount}
                    </span>
                    <button 
                        onClick={() => setPageNum(p => Math.min(pageCount, p + 1))}
                        disabled={pageNum >= pageCount}
                        className="p-1 hover:bg-slate-100 rounded disabled:opacity-30"
                    >
                        <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    </button>
                </div>
                
                <div className="flex items-center gap-2">
                     <button 
                        onClick={() => setScale(s => Math.max(0.5, s - 0.25))}
                        className="p-1 hover:bg-slate-100 rounded"
                        title="Zoom Out"
                    >
                        <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
                    </button>
                    <span className="text-sm w-12 text-center text-slate-600">{Math.round(scale * 100)}%</span>
                     <button 
                        onClick={() => setScale(s => Math.min(3, s + 0.25))}
                        className="p-1 hover:bg-slate-100 rounded"
                        title="Zoom In"
                    >
                        <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    </button>
                </div>
            </div>

            {/* Viewer */}
            <div className="flex-1 overflow-auto flex justify-center p-4 bg-slate-50" ref={containerRef}>
                <canvas ref={canvasRef} className="shadow-lg" />
            </div>
        </div>
    );
};