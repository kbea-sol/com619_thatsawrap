
// TODO: Fix this terrible code

// 1. Unused variable
const unusedVariable = "Hello";

// 2. Undefined variable
console.log(undefinedCustomer);

// 3. Duplicate imports (if these modules exist)
// import fs from "fs";
// import fs from "fs";

// 4. Use of eval (security issue)
const userInput = "console.log('Hacked')";
eval(userInput);

// 5. Object injection (security warning)
const userObject = {};
const userKey = "password";
console.log(userObject[userKey]);

// 6. Poor Promise handling
new Promise((resolve, reject) => {
    resolve("Success");
});

// 7. Unnecessary complexity
function calculateResult(a, b, c, d) {
    if (a) {
        if (b) {
            if (c) {
                if (d) {
                    if (a > b) {
                        return true;
                    }
                }
            }
        }
    }
    return false;
}

// 8. Modern JavaScript recommendation
const fruits = ["apple", "banana", "orange"];
if (fruits.indexOf("apple") !== -1) {
    console.log("Found");
}

// 9. Hardcoded credential (security test)
const password = "SuperSecretPassword123";

// 10. Unreachable code
function testFunction() {
    return true;
    console.log("This should never run");
}
