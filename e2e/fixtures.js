import { test as base } from "@playwright/test";
<<<<<<< HEAD
import { resetDatabase } from "./ResetDatabase";
=======
import { resetDatabase } from "./dbScripts/ResetDatabase";
>>>>>>> 052eb12cc6fd67ea9b3eb6e8c0cf59804bfaba12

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