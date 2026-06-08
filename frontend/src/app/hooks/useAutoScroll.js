"use client"

import { useEffect, useRef } from 'react';

export function useAutoScroll(dependencies) {
    const containerRef = useRef(null);

    useEffect(() => {
        if (containerRef.current) {
            const frame = requestAnimationFrame(() => {
                if (containerRef.current) {
                    containerRef.current.scrollTo({
                        top: containerRef.current.scrollHeight,
                        behavior: 'smooth',
                    });
                }
            });

            return () => cancelAnimationFrame(frame);
        }
    }, dependencies);

    return containerRef;
}
