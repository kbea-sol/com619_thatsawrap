import { add } from './example';

test('adds two integers together', ()=> {
    expect(add(2,3)).toBe(5)
});


test('adds two decimal numbers together', ()=> {
    expect(add(0.5,1.2)).toBe(1.7)
});

test('adds 0 to 0', ()=> {
    expect(add(0,0)).toBe(0)
});

test('pass a string into the add function', ()=> {
    expect(()=> add("0.5",1)).toThrow(TypeError)
});
