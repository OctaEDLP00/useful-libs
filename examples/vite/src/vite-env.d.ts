/// <reference types="vite/client" />

type PickPartial<T, K extends keyof T> = Partial<Pick<T, K>> & Omit<T, K>
type OmitPartial<T, K extends keyof T> = Partial<Omit<T, K>> & Pick<T, K>
