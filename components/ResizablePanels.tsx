import React, { useState, useRef, useCallback } from 'react';

interface ResizablePanelsProps {
  direction: 'horizontal' | 'vertical';
  children: React.ReactNode | React.ReactNode[];
  initialSizes?: number[];
}

const ResizablePanels: React.FC<ResizablePanelsProps> = ({ direction, children, initialSizes }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const childArray = React.Children.toArray(children);

  const [sizes, setSizes] = useState<number[]>(() => {
    if (initialSizes && initialSizes.length === childArray.length) {
      return initialSizes;
    }
    return Array(childArray.length).fill(100 / childArray.length);
  });
  const [isDragging, setIsDragging] = useState<number | null>(null);

  const handleMouseUp = useCallback(() => {
    setIsDragging(null);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging === null || !containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const totalSize = direction === 'horizontal' ? containerRect.width : containerRect.height;
    
    // Calculate the position of the divider
    const dividerPosition = direction === 'horizontal' 
      ? containerRect.left + sizes.slice(0, isDragging + 1).reduce((acc, size) => acc + (size / 100 * totalSize), 0)
      : containerRect.top + sizes.slice(0, isDragging + 1).reduce((acc, size) => acc + (size / 100 * totalSize), 0);
      
    const mousePosition = direction === 'horizontal' ? e.clientX : e.clientY;

    const delta = mousePosition - dividerPosition;
    const deltaPercent = (delta / totalSize) * 100;

    setSizes(prevSizes => {
      const newSizes = [...prevSizes];
      const minSize = 5; // Minimum 5% size for a panel

      const sizeA = newSizes[isDragging];
      const sizeB = newSizes[isDragging + 1];

      let newSizeA = sizeA + deltaPercent;
      let newSizeB = sizeB - deltaPercent;

      if (newSizeA < minSize) {
        const diff = minSize - newSizeA;
        newSizeA = minSize;
        newSizeB -= diff;
      }
      if (newSizeB < minSize) {
        const diff = minSize - newSizeB;
        newSizeB = minSize;
        newSizeA -= diff;
      }
      
      // Ensure total size remains 100
      const total = newSizeA + newSizeB;
      const originalTotal = sizeA + sizeB;
      newSizes[isDragging] = (newSizeA / total) * originalTotal;
      newSizes[isDragging + 1] = (newSizeB / total) * originalTotal;

      return newSizes;
    });
  }, [isDragging, direction, sizes]);


  React.useEffect(() => {
    if (isDragging !== null) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  if (childArray.length <= 1) {
    return <div className="w-full h-full">{children}</div>;
  }

  const handleMouseDown = (index: number) => {
    setIsDragging(index);
  };

  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: direction === 'horizontal' ? 'row' : 'column',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  };

  return (
    <div ref={containerRef} style={containerStyle}>
      {childArray.map((child, index) => (
        <React.Fragment key={index}>
          <div style={{ flexGrow: sizes[index], flexBasis: 0, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
            {child}
          </div>
          {index < childArray.length - 1 && (
            <div
              onMouseDown={() => handleMouseDown(index)}
              className={`flex-shrink-0 group transition-colors ${direction === 'horizontal' ? 'w-1.5 cursor-col-resize' : 'h-1.5 cursor-row-resize'}`}
              style={{ background: isDragging === index ? 'var(--theme-accent)' : 'var(--theme-panel-border)'}}
            >
              <div 
                className={`w-full h-full bg-transparent group-hover:bg-[var(--theme-accent)] transition-colors`}
                style={{ filter: 'drop-shadow(0 0 5px var(--theme-glow-accent))' }}
               />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default ResizablePanels;