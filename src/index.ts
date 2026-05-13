export type Issue = {
    code: string;
    message: string;
    path: Array<string | number>;
};

export type ValidationResult<T> =
    | { success: true; data: T }
    | { success: false; issues: Issue[] };

export function validateString(input: unknown): ValidationResult<string> {
    if (typeof input !== "string") {
        return {
            success: false,
            issues: [
                {
                    code: "invalid_type",
                    message: "Expected string",
                    path: []
                }
            ]
        };
    }

    return {
        success: true,
        data: input
    };
}

export function validateNumber(input: unknown): ValidationResult<number> {
    if (typeof input !== "number" || Number.isNaN(input)) {
        return {
            success: false,
            issues: [
                {
                    code: "invalid_type",
                    message: "Expected number",
                    path: []
                }
            ]
        }
    }

    return {
        success: true,
        data: input
    }
}

export function validateBoolean(input: unknown): ValidationResult<boolean> {
    if (typeof input !== "boolean") {
        return {
            success: false,
            issues: [
                {
                    code: "invalid_type",
                    message: "Expected boolean",
                    path: []
                }
            ]
        }
    }

    return {
        success: true,
        data: input
    }
}

export type Validator<T> = (input: unknown) => ValidationResult<T>;

type Shape = Record<string, Validator<unknown>>;

type InferShape<TShape extends Shape> = {
    [K in keyof TShape]: TShape[K] extends Validator<infer TValue> ? TValue : never;
};

function addPathPrefix(issues: Issue[], key: string): Issue[] {
    return issues.map((issue) => ({
        ...issue,
        path: [key, ...issue.path]
    }));
}

export function optional<T>(validator: Validator<T>): Validator<T | undefined> {
    return (input: unknown) => {
        if (input === undefined) {
            return {
                success: true,
                data: undefined
            };
        }

        return validator(input);
    };
}

export function nullable<T>(validator: Validator<T>): Validator<T | null> {
    return (input: unknown) => {
        if (input === null) {
            return {
                success: true,
                data: null
            };
        }

        return validator(input);
    };
}

export function arrayOf<T>(itemValidator: Validator<T>): Validator<T[]> {
    return (input: unknown) => {

        if (!Array.isArray(input)) {
            return {
                success: false,
                issues: [
                    {
                        code: "invalid_type",
                        message: "Expected array",
                        path: []
                    }
                ]
            }
        }

        const output: T[] = [];
        const issues: Issue[] = [];

        // 3) Пройти по массиву циклом по индексу i
        input.forEach((item, i) => {
            const itemResult = itemValidator(item);

            if (!itemResult.success) {
                issues.push(...itemResult.issues.map(issue => ({...issue, path: [i, ...issue.path]})));
            } else {
                output.push(itemResult.data);
            }
        });

        if (issues.length > 0) {
            return {
                success: false,
                issues
            };
        }

        return {
            success: true,
            data: output
        };
    };
}

export function validateObject<TShape extends Shape>(
    shape: TShape,
    input: unknown
): ValidationResult<InferShape<TShape>> {
    if (typeof input !== "object" || input === null || Array.isArray(input)) {
        return {
            success: false,
            issues: [
                {
                    code: "invalid_type",
                    message: "Expected object",
                    path: []
                }
            ]
        }
    }

    const obj = input as Record<string, unknown>;
    const output: Partial<InferShape<TShape>> = {};
    const issues: Issue[] = [];

    for (const key of Object.keys(shape) as Array<keyof TShape>) {
        const validator = shape[key]!;
        const result = validator(obj[key as string]);

        if (!result.success) {
            issues.push(...addPathPrefix(result.issues, String(key)));
        } else {
            output[key] = result.data as InferShape<TShape>[typeof key];
        }
    }

    if (issues.length > 0) {
        return {success: false, issues};
    }

    return {
        success: true,
        data: output as InferShape<TShape>
    };
}

export type RefinePredicate<T> = (value: T) => boolean;
export type RefineMessage<T> = string | ((value: T) => string);

export function refine<T>(
    validator: Validator<T>,
    predicate: RefinePredicate<T>,
    message: RefineMessage<T>
): Validator<T> {
    return (input: unknown) => {
        const baseResult = validator(input);

        if (!baseResult.success) {
            return baseResult;
        }

        if (!predicate(baseResult.data)) {
            return {
                success: false,
                issues: [
                    {
                        code: "invalid_value",
                        message: typeof message === "function" ? message(baseResult.data) : message,
                        path: []
                    }
                ]
            }
        }

        return baseResult;
    };
}

const validateName = refine(validateString, (value) => value.trim().length >= 2, "Name must have at least 2 non-space characters")

const validateTag = refine(validateString, (value) => value.trim().length > 0, "Tag cannot be empty")

export const validateUser = (input: unknown) =>
    validateObject(
        {
            name: validateName,
            age: optional(nullable(validateNumber)),
            tags: optional(arrayOf(validateTag))
        },
        input
    );
