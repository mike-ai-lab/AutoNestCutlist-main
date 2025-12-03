import React, { useState, useRef, useEffect } from 'react';

interface ProfessionalLayoutProps {
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export const ProfessionalLayout: React.FC<ProfessionalLayoutProps> = ({
  leftPanel,
  rightPanel,
  title = "Professional Report",
  subtitle = "Generated with AutoNestCut Technology"
}) => {
  const [leftWidth, setLeftWidth] = useState(400);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const resizerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsResizing(true);
    e.preventDefault();
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing || !containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const newLeftWidth = e.clientX - containerRect.left;
    const totalWidth = containerRect.width;

    // Ensure minimum widths
    const minLeftWidth = 300;
    const minRightWidth = 400;

    if (newLeftWidth >= minLeftWidth && (totalWidth - newLeftWidth) >= minRightWidth) {
      setLeftWidth(newLeftWidth);
    }
  };

  const handleMouseUp = () => {
    setIsResizing(false);
  };

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';

      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };
    }
  }, [isResizing]);

  return (
    <div className="layout-professional">
      {/* Professional Header */}
      <header className="header-professional">
        <div>
          <h1 className="heading-professional medium">{title}</h1>
          <p className="text-professional-secondary text-xs">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-professional">
            <svg className="icon-professional" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export
          </button>
          <button className="btn-professional primary">
            <svg className="icon-professional" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print
          </button>
        </div>
      </header>

      {/* Main Content with Cohesive Scrolling */}
      <main 
        ref={containerRef}
        className="main-professional"
        style={{ 
          display: 'flex',
          flex: 1,
          overflowY: 'auto', // Cohesive scrolling
          overflowX: 'hidden'
        }}
      >
        {/* Left Panel */}
        <div 
          className="sidebar-professional"
          style={{ 
            flex: `0 0 ${leftWidth}px`,
            minWidth: `${leftWidth}px`,
            overflowY: 'visible', // No individual scrolling
            overflowX: 'hidden'
          }}
        >
          {leftPanel}
        </div>

        {/* Resizer */}
        <div
          ref={resizerRef}
          className="cursor-col-resize bg-slate-300 hover:bg-slate-400 transition-colors"
          style={{
            width: '8px',
            flexShrink: 0,
            borderLeft: '1px solid var(--base-300-color)',
            borderRight: '1px solid var(--base-300-color)',
            background: isResizing ? 'var(--primary-color)' : 'var(--base-300-color)'
          }}
          onMouseDown={handleMouseDown}
        />

        {/* Right Panel */}
        <div 
          className="content-professional"
          style={{ 
            flex: '1 1 auto',
            overflowY: 'visible', // No individual scrolling
            overflowX: 'hidden',
            minWidth: 0
          }}
        >
          {rightPanel}
        </div>
      </main>
    </div>
  );
};

// Professional Table Component
interface ProfessionalTableProps {
  headers: string[];
  data: (string | number)[][];
  className?: string;
}

export const ProfessionalTable: React.FC<ProfessionalTableProps> = ({
  headers,
  data,
  className = ''
}) => {
  return (
    <div className={`card-professional ${className}`}>
      <table className="table-professional">
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th key={index}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Professional Card Component
interface ProfessionalCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export const ProfessionalCard: React.FC<ProfessionalCardProps> = ({
  title,
  children,
  className = ''
}) => {
  return (
    <div className={`card-professional ${className}`}>
      <h3 className="heading-professional small mb-4">{title}</h3>
      {children}
    </div>
  );
};

// Professional Button Component
interface ProfessionalButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ProfessionalButton: React.FC<ProfessionalButtonProps> = ({
  children,
  onClick,
  variant = 'default',
  size = 'md',
  className = ''
}) => {
  const baseClass = 'btn-professional';
  const variantClass = variant !== 'default' ? variant : '';
  const sizeClass = size === 'sm' ? 'text-sm px-3 py-1.5' : size === 'lg' ? 'text-lg px-6 py-3' : '';

  return (
    <button 
      className={`${baseClass} ${variantClass} ${sizeClass} ${className}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

// Professional Status Badge Component
interface ProfessionalStatusProps {
  status: 'success' | 'warning' | 'error';
  children: React.ReactNode;
}

export const ProfessionalStatus: React.FC<ProfessionalStatusProps> = ({
  status,
  children
}) => {
  return (
    <span className={`status-professional ${status}`}>
      {children}
    </span>
  );
};