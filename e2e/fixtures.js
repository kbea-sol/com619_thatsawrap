import { test as base } from "@playwright/test";
import { resetDatabase } from "./ResetDatabase";

export const test = base.extend({
    
    resetDb: [async ( {}, use) => 
        {
            await resetDatabase();
            await use();
        },
        { auto: true }
    ]
})

export { expect } from "@playwright/test"