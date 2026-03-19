import { lazy } from 'react';

// previewUrl이 있는 에이전트는 router.push로 이동하므로 registry 불필요
// 이 registry는 previewUrl이 없는 에이전트(ops-support, data-query)의 fallback용
export const agentUIRegistry: Record<string, React.LazyExoticComponent<React.ComponentType>> = {};

export const defaultAgentUI = lazy(() => import('./default'));
