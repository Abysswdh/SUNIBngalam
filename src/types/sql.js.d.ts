declare module 'sql.js' {
    interface Database {
        run(sql: string, params?: unknown[]): void;
        exec(sql: string): { columns: string[]; values: unknown[][] }[];
        export(): Uint8Array;
        close(): void;
    }

    interface SqlJsStatic {
        Database: new (data?: ArrayLike<number>) => Database;
    }

    interface SqlJsOptions {
        locateFile?: (file: string) => string;
    }

    export default function initSqlJs(options?: SqlJsOptions): Promise<SqlJsStatic>;
    export { Database };
}
