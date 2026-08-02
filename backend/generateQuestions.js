const fs = require('fs');
const path = require('path');

// Generate questions for each concept and difficulty
function generateQuestions() {
    const questions = [];

    // ===== VARIABLES =====
    const variablesBeginner = [
        { text: 'What is the correct syntax to declare an integer variable in C++?', options: ['int x;', 'integer x;', 'var x;', 'num x;'], correctAnswer: 'int x;' },
        { text: 'Which data type stores a single character?', options: ['char', 'string', 'int', 'float'], correctAnswer: 'char' },
        { text: 'What does "int" stand for?', options: ['Integer', 'Internal', 'Interface', 'Initial'], correctAnswer: 'Integer' },
        { text: 'Which keyword declares a decimal number variable?', options: ['float', 'int', 'char', 'bool'], correctAnswer: 'float' },
        { text: 'How many bytes is an int typically?', options: ['4', '2', '8', '1'], correctAnswer: '4' },
        { text: 'Which is a valid variable name?', options: ['_myVar', '2var', 'my var', 'float'], correctAnswer: '_myVar' },
        { text: 'What keyword makes a variable constant?', options: ['const', 'static', 'final', 'fixed'], correctAnswer: 'const' },
        { text: 'How to declare multiple int variables?', options: ['int a, b, c;', 'int a; int b; int c;', 'Both', 'Neither'], correctAnswer: 'Both' },
        { text: 'What is the default value of an uninitialized local variable?', options: ['Garbage', '0', 'NULL', 'undefined'], correctAnswer: 'Garbage' },
        { text: 'Which of these is NOT a C++ data type?', options: ['number', 'int', 'char', 'bool'], correctAnswer: 'number' },
        { text: 'What does the "double" data type store?', options: ['Decimal numbers', 'Integers', 'Characters', 'Boolean'], correctAnswer: 'Decimal numbers' },
        { text: 'What is the size of a char variable?', options: ['1 byte', '2 bytes', '4 bytes', '8 bytes'], correctAnswer: '1 byte' },
        { text: 'Which symbol is used to assign a value to a variable?', options: ['=', '==', ':=', '<-'], correctAnswer: '=' },
        { text: 'What is a global variable?', options: ['Declared outside functions', 'Declared inside main', 'Declared in a loop', 'Declared as const'], correctAnswer: 'Declared outside functions' },
        { text: 'What does "bool" store?', options: ['true or false', 'numbers', 'text', 'decimal'], correctAnswer: 'true or false' },
    ];

    const variablesIntermediate = [
        { text: 'What is the scope of a local variable?', options: ['Inside its block', 'Whole program', 'All functions', 'Header files'], correctAnswer: 'Inside its block' },
        { text: 'What does "extern" keyword do?', options: ['Declares external linkage', 'Makes constant', 'Creates variable', 'Deletes variable'], correctAnswer: 'Declares external linkage' },
        { text: 'What is a static variable?', options: ['Persists between calls', 'Deleted after use', 'Global only', 'Const only'], correctAnswer: 'Persists between calls' },
        { text: 'What is variable shadowing?', options: ['Inner hides outer', 'Deletion', 'Memory leak', 'Type change'], correctAnswer: 'Inner hides outer' },
        { text: 'What does "auto" keyword do in C++?', options: ['Auto type deduction', 'Manual type', 'Static type', 'Dynamic type'], correctAnswer: 'Auto type deduction' },
        { text: 'What is the size of a long double?', options: ['10-16 bytes', '4 bytes', '8 bytes', '2 bytes'], correctAnswer: '10-16 bytes' },
        { text: 'Which storage class preserves value between function calls?', options: ['static', 'extern', 'auto', 'register'], correctAnswer: 'static' },
        { text: 'What is type casting?', options: ['Converting data types', 'Creating variables', 'Deleting data', 'Looping'], correctAnswer: 'Converting data types' },
        { text: 'What does "volatile" keyword indicate?', options: ['Value can change anytime', 'Value is constant', 'Value is static', 'Value is private'], correctAnswer: 'Value can change anytime' },
        { text: 'What is the default type of a floating-point literal?', options: ['double', 'float', 'long double', 'int'], correctAnswer: 'double' },
    ];

    const variablesAdvanced = [
        { text: 'What is move semantics in C++?', options: ['Transferring resources', 'Copying data', 'Deleting objects', 'Creating references'], correctAnswer: 'Transferring resources' },
        { text: 'What does "decltype" do?', options: ['Deduces type of expression', 'Declares type', 'Deletes type', 'Converts type'], correctAnswer: 'Deduces type of expression' },
        { text: 'What is type erasure?', options: ['Hiding type info', 'Revealing type', 'Converting types', 'Creating types'], correctAnswer: 'Hiding type info' },
        { text: 'What is SFINAE?', options: ['Substitution Failure Is Not An Error', 'Simple Function Interface', 'Static Function Inline', 'Safe Float Integer'], correctAnswer: 'Substitution Failure Is Not An Error' },
        { text: 'What is constexpr?', options: ['Compile-time evaluation', 'Runtime evaluation', 'Static variable', 'Dynamic allocation'], correctAnswer: 'Compile-time evaluation' },
    ];

    // ===== LOOPS =====
    const loopsBeginner = [
        { text: 'How many times: for(int i=0; i<5; i++) runs?', options: ['5', '4', '6', '0'], correctAnswer: '5' },
        { text: 'Which loop checks condition first?', options: ['while', 'do-while', 'for only', 'All'], correctAnswer: 'while' },
        { text: 'What does "break" do?', options: ['Exits loop', 'Skips iteration', 'Restarts', 'Ends program'], correctAnswer: 'Exits loop' },
        { text: 'What does "continue" do?', options: ['Skips iteration', 'Exits loop', 'Restarts', 'Ends program'], correctAnswer: 'Skips iteration' },
        { text: 'Which loop runs at least once?', options: ['do-while', 'while', 'for', 'none'], correctAnswer: 'do-while' },
        { text: 'What is an infinite loop?', options: ['Never stops', 'Runs once', 'Runs twice', 'Never runs'], correctAnswer: 'Never stops' },
        { text: 'What is the correct for loop syntax?', options: ['for(init;condition;update)', 'for(condition;init;update)', 'for(update;init;condition)', 'for(init;update;condition)'], correctAnswer: 'for(init;condition;update)' },
        { text: 'How to loop through an array?', options: ['for(int i=0;i<n;i++)', 'loop(array)', 'foreach(array)', 'while(array)'], correctAnswer: 'for(int i=0;i<n;i++)' },
        { text: 'What is a nested loop?', options: ['Loop inside loop', 'Single loop', 'Infinite loop', 'Empty loop'], correctAnswer: 'Loop inside loop' },
        { text: 'Which header is needed for std::for_each?', options: ['<algorithm>', '<loop>', '<iterator>', '<vector>'], correctAnswer: '<algorithm>' },
    ];

    const loopsIntermediate = [
        { text: 'What is range-based for loop?', options: ['for(auto x : container)', 'for(x in container)', 'foreach(x, container)', 'loop(x, container)'], correctAnswer: 'for(auto x : container)' },
        { text: 'What is loop unrolling?', options: ['Optimization', 'Infinite loop', 'Nested loop', 'Error'], correctAnswer: 'Optimization' },
        { text: 'When to use while vs for?', options: ['Unknown iterations vs known', 'Always for', 'Always while', 'Never while'], correctAnswer: 'Unknown iterations vs known' },
        { text: 'What does "goto" do?', options: ['Jumps to label', 'Exits program', 'Restarts loop', 'Skips iteration'], correctAnswer: 'Jumps to label' },
        { text: 'What is loop fusion?', options: ['Combining loops', 'Splitting loops', 'Removing loops', 'Adding loops'], correctAnswer: 'Combining loops' },
    ];

    const loopsAdvanced = [
        { text: 'What is loop invariant?', options: ['Condition always true', 'Always false', 'Loop counter', 'Exit condition'], correctAnswer: 'Condition always true' },
        { text: 'What is tail recursion optimization?', options: ['Converts recursion to loop', 'Adds recursion', 'Removes recursion', 'Doubles recursion'], correctAnswer: 'Converts recursion to loop' },
    ];

    // ===== ARRAYS =====
    const arraysBeginner = [
        { text: 'First element index in C++ array?', options: ['0', '1', '-1', 'Depends'], correctAnswer: '0' },
        { text: 'How to declare array of 5 ints?', options: ['int arr[5];', 'int arr(5);', 'array int[5];', 'int[5] arr;'], correctAnswer: 'int arr[5];' },
        { text: 'Output: int arr[3]={1,2,3}; cout<<arr[1];?', options: ['2', '1', '3', 'Error'], correctAnswer: '2' },
        { text: 'How to access 3rd element?', options: ['arr[2]', 'arr[3]', 'arr[1]', 'arr[0]'], correctAnswer: 'arr[2]' },
        { text: 'What is array size fixed after declaration?', options: ['Yes', 'No', 'Sometimes', 'Depends on type'], correctAnswer: 'Yes' },
        { text: 'What happens accessing out of bounds?', options: ['Undefined behavior', 'Returns 0', 'Returns null', 'Throws exception'], correctAnswer: 'Undefined behavior' },
        { text: 'How to initialize all elements to 0?', options: ['int arr[5]={0};', 'int arr[5];', 'int arr[5]=0;', 'int arr[5]=null;'], correctAnswer: 'int arr[5]={0};' },
        { text: 'What is a multidimensional array?', options: ['Array of arrays', 'Single array', 'Dynamic array', 'Vector'], correctAnswer: 'Array of arrays' },
        { text: 'How to find array size?', options: ['sizeof(arr)/sizeof(arr[0])', 'arr.length()', 'arr.size()', 'length(arr)'], correctAnswer: 'sizeof(arr)/sizeof(arr[0])' },
        { text: 'Can arrays store different data types?', options: ['No, same type only', 'Yes', 'Sometimes', 'Depends'], correctAnswer: 'No, same type only' },
    ];

    const arraysIntermediate = [
        { text: 'What is std::array?', options: ['Wrapper for fixed array', 'Dynamic array', 'Linked list', 'Vector'], correctAnswer: 'Wrapper for fixed array' },
        { text: 'What is std::vector?', options: ['Dynamic array', 'Fixed array', 'Linked list', 'Map'], correctAnswer: 'Dynamic array' },
        { text: 'How to add element to vector?', options: ['push_back()', 'add()', 'insert()', 'append()'], correctAnswer: 'push_back()' },
        { text: 'What is array decay?', options: ['Array to pointer', 'Pointer to array', 'Memory leak', 'Type change'], correctAnswer: 'Array to pointer' },
        { text: 'How to sort an array?', options: ['std::sort()', 'array.sort()', 'sortArray()', 'bubble()'], correctAnswer: 'std::sort()' },
    ];

    const arraysAdvanced = [
        { text: 'What is a sparse array?', options: ['Mostly empty elements', 'Fully filled', '2D array', 'Dynamic array'], correctAnswer: 'Mostly empty elements' },
        { text: 'What is cache-friendly array access?', options: ['Sequential access', 'Random access', 'Reverse access', 'Skip access'], correctAnswer: 'Sequential access' },
    ];

    // ===== POINTERS =====
    const pointersBeginner = [
        { text: 'What does a pointer store?', options: ['Memory address', 'Value', 'Type', 'Function'], correctAnswer: 'Memory address' },
        { text: 'Which operator gets address?', options: ['&', '*', '.', '->'], correctAnswer: '&' },
        { text: 'Which operator dereferences?', options: ['*', '&', '.', '->'], correctAnswer: '*' },
        { text: 'How to declare a pointer?', options: ['int* p;', 'int p*;', 'pointer int p;', 'ptr int p;'], correctAnswer: 'int* p;' },
        { text: 'What is a null pointer?', options: ['Points to nothing', 'Points to 0', 'Deleted', 'Void'], correctAnswer: 'Points to nothing' },
        { text: 'Output: int x=5; int* p=&x; cout<<*p;?', options: ['5', 'Address', 'Error', '0'], correctAnswer: '5' },
        { text: 'What is the size of a pointer?', options: ['4 or 8 bytes', '1 byte', 'Same as int', '2 bytes'], correctAnswer: '4 or 8 bytes' },
        { text: 'Can a pointer point to another pointer?', options: ['Yes (double pointer)', 'No', 'Only in C', 'Only with arrays'], correctAnswer: 'Yes (double pointer)' },
        { text: 'What is a void pointer?', options: ['Can point to any type', 'Points to nothing', 'Null pointer', 'Invalid pointer'], correctAnswer: 'Can point to any type' },
        { text: 'How to initialize a pointer to null?', options: ['int* p = nullptr;', 'int* p = 0;', 'Both', 'Neither'], correctAnswer: 'Both' },
    ];

    const pointersIntermediate = [
        { text: 'What is pointer arithmetic?', options: ['Adding/subtracting to pointer', 'Math on values', 'Array indexing', 'Type casting'], correctAnswer: 'Adding/subtracting to pointer' },
        { text: 'What is a dangling pointer?', options: ['Points to freed memory', 'Null pointer', 'Void pointer', 'Smart pointer'], correctAnswer: 'Points to freed memory' },
        { text: 'What is a memory leak?', options: ['Unfreed allocated memory', 'Freed memory', 'Corrupted memory', 'Stack overflow'], correctAnswer: 'Unfreed allocated memory' },
        { text: 'What is a function pointer?', options: ['Points to function', 'Returns pointer', 'Void pointer', 'Null pointer'], correctAnswer: 'Points to function' },
        { text: 'How to allocate memory dynamically?', options: ['new keyword', 'malloc()', 'Both', 'alloc()'], correctAnswer: 'Both' },
    ];

    const pointersAdvanced = [
        { text: 'What is a smart pointer?', options: ['Auto memory management', 'Dumb pointer', 'Raw pointer', 'Void pointer'], correctAnswer: 'Auto memory management' },
        { text: 'What is std::unique_ptr?', options: ['Exclusive ownership', 'Shared ownership', 'Weak reference', 'Raw pointer'], correctAnswer: 'Exclusive ownership' },
        { text: 'What is std::shared_ptr?', options: ['Shared ownership', 'Exclusive', 'Weak', 'Raw'], correctAnswer: 'Shared ownership' },
        { text: 'What is pointer aliasing?', options: ['Multiple pointers to same memory', 'Null pointers', 'Array pointers', 'Function pointers'], correctAnswer: 'Multiple pointers to same memory' },
        { text: 'What is restrict keyword?', options: ['No aliasing guarantee', 'Allow aliasing', 'Const pointer', 'Volatile pointer'], correctAnswer: 'No aliasing guarantee' },
    ];

    // ===== FUNCTIONS =====
    const functionsBeginner = [
        { text: 'Return type for no return?', options: ['void', 'null', 'empty', 'none'], correctAnswer: 'void' },
        { text: 'Which keyword returns value?', options: ['return', 'break', 'continue', 'exit'], correctAnswer: 'return' },
        { text: 'What is a function prototype?', options: ['Declaration without body', 'Function call', 'Function body', 'Return type'], correctAnswer: 'Declaration without body' },
        { text: 'How to call a function?', options: ['functionName();', 'call functionName;', 'run functionName;', 'execute functionName;'], correctAnswer: 'functionName();' },
        { text: 'What are parameters?', options: ['Inputs to function', 'Outputs', 'Return values', 'Variables'], correctAnswer: 'Inputs to function' },
        { text: 'Can a function call itself?', options: ['Yes (recursion)', 'No', 'Only in loops', 'Only with pointers'], correctAnswer: 'Yes (recursion)' },
        { text: 'What is a default argument?', options: ['Pre-set parameter value', 'Required parameter', 'Optional return', 'Void parameter'], correctAnswer: 'Pre-set parameter value' },
        { text: 'How to pass by reference?', options: ['Use & in parameter', 'Use * in parameter', 'Use value', 'Use pointer only'], correctAnswer: 'Use & in parameter' },
        { text: 'What is function signature?', options: ['Name + parameters', 'Return type only', 'Body only', 'Name only'], correctAnswer: 'Name + parameters' },
        { text: 'Can functions have same name?', options: ['Yes (overloading)', 'No', 'Only in classes', 'Only with templates'], correctAnswer: 'Yes (overloading)' },
    ];

    const functionsIntermediate = [
        { text: 'What is function overloading?', options: ['Same name, different params', 'Same name, same params', 'Different name', 'Virtual function'], correctAnswer: 'Same name, different params' },
        { text: 'What is inline function?', options: ['Expanded at call site', 'Virtual function', 'Static function', 'Friend function'], correctAnswer: 'Expanded at call site' },
        { text: 'What is a callback function?', options: ['Passed as argument', 'Return value', 'Main function', 'Constructor'], correctAnswer: 'Passed as argument' },
        { text: 'What is tail recursion?', options: ['Recursive call is last', 'First call', 'Middle call', 'No recursion'], correctAnswer: 'Recursive call is last' },
        { text: 'What is a functor?', options: ['Object acting as function', 'Pure function', 'Lambda', 'Pointer'], correctAnswer: 'Object acting as function' },
    ];

    const functionsAdvanced = [
        { text: 'What is std::function?', options: ['General function wrapper', 'Specific function', 'Lambda only', 'Pointer only'], correctAnswer: 'General function wrapper' },
        { text: 'What is perfect forwarding?', options: ['Preserves value category', 'Copies values', 'Moves values', 'Deletes values'], correctAnswer: 'Preserves value category' },
        { text: 'What is SFINAE in templates?', options: ['Substitution failure', 'Template success', 'Function overloading', 'Class template'], correctAnswer: 'Substitution failure' },
    ];

    // ===== OOP =====
    const oopBeginner = [
        { text: 'What is a class?', options: ['Blueprint for objects', 'Variable', 'Function', 'Loop'], correctAnswer: 'Blueprint for objects' },
        { text: 'What is an object?', options: ['Instance of class', 'Class definition', 'Method', 'Constructor'], correctAnswer: 'Instance of class' },
        { text: 'What is a constructor?', options: ['Initializes object', 'Destroys object', 'Copies object', 'Moves object'], correctAnswer: 'Initializes object' },
        { text: 'What is a destructor?', options: ['Cleans up object', 'Creates object', 'Copies object', 'Moves object'], correctAnswer: 'Cleans up object' },
        { text: 'What is encapsulation?', options: ['Hiding data', 'Showing data', 'Deleting data', 'Copying data'], correctAnswer: 'Hiding data' },
        { text: 'What is public access?', options: ['Accessible everywhere', 'Class only', 'Derived only', 'Friend only'], correctAnswer: 'Accessible everywhere' },
        { text: 'What is private access?', options: ['Class only', 'Everywhere', 'Derived only', 'Friend only'], correctAnswer: 'Class only' },
        { text: 'What is a member function?', options: ['Function inside class', 'Global function', 'Main function', 'Static function'], correctAnswer: 'Function inside class' },
        { text: 'How to create an object?', options: ['ClassName obj;', 'new ClassName;', 'Both', 'ClassName();'], correctAnswer: 'Both' },
        { text: 'What is "this" pointer?', options: ['Points to current object', 'Null pointer', 'Void pointer', 'Smart pointer'], correctAnswer: 'Points to current object' },
    ];

    const oopIntermediate = [
        { text: 'What is inheritance?', options: ['Deriving from base', 'Creating objects', 'Deleting', 'Overloading'], correctAnswer: 'Deriving from base' },
        { text: 'What is polymorphism?', options: ['Many forms', 'Single form', 'No form', 'Static form'], correctAnswer: 'Many forms' },
        { text: 'What is a virtual function?', options: ['Overridable in derived', 'Static function', 'Friend function', 'Inline function'], correctAnswer: 'Overridable in derived' },
        { text: 'What is an abstract class?', options: ['Has pure virtual function', 'No functions', 'All functions defined', 'Template class'], correctAnswer: 'Has pure virtual function' },
        { text: 'What is multiple inheritance?', options: ['Inheriting from multiple classes', 'Single inheritance', 'No inheritance', 'Virtual inheritance'], correctAnswer: 'Inheriting from multiple classes' },
        { text: 'What is friend function?', options: ['Accesses private members', 'Public function', 'Virtual function', 'Static function'], correctAnswer: 'Accesses private members' },
        { text: 'What is operator overloading?', options: ['Custom operator behavior', 'Default operators', 'No operators', 'All operators'], correctAnswer: 'Custom operator behavior' },
        { text: 'What is a copy constructor?', options: ['Creates object from another', 'Default constructor', 'Destructor', 'Move constructor'], correctAnswer: 'Creates object from another' },
    ];

    const oopAdvanced = [
        { text: 'What is virtual inheritance?', options: ['Solves diamond problem', 'Multiple inheritance', 'Single inheritance', 'No inheritance'], correctAnswer: 'Solves diamond problem' },
        { text: 'What is RAII?', options: ['Resource Acquisition Is Initialization', 'Random Access', 'Runtime Interface', 'Reference Allocation'], correctAnswer: 'Resource Acquisition Is Initialization' },
        { text: 'What is CRTP?', options: ['Curiously Recurring Template Pattern', 'Class Runtime Template', 'Constant Reference Type', 'Constructor Return Type'], correctAnswer: 'Curiously Recurring Template Pattern' },
        { text: 'What is type erasure?', options: ['Hiding concrete type', 'Revealing type', 'Converting type', 'Creating type'], correctAnswer: 'Hiding concrete type' },
        { text: 'What is PIMPL idiom?', options: ['Pointer to Implementation', 'Public Implementation', 'Private Interface', 'Protected Method'], correctAnswer: 'Pointer to Implementation' },
    ];

    // ===== Add all questions with concepts =====
    const allQuestionSets = [
        { concept: 'variables', questions: variablesBeginner, difficulty: 'Beginner' },
        { concept: 'variables', questions: variablesIntermediate, difficulty: 'Intermediate' },
        { concept: 'variables', questions: variablesAdvanced, difficulty: 'Advanced' },
        { concept: 'loops', questions: loopsBeginner, difficulty: 'Beginner' },
        { concept: 'loops', questions: loopsIntermediate, difficulty: 'Intermediate' },
        { concept: 'loops', questions: loopsAdvanced, difficulty: 'Advanced' },
        { concept: 'arrays', questions: arraysBeginner, difficulty: 'Beginner' },
        { concept: 'arrays', questions: arraysIntermediate, difficulty: 'Intermediate' },
        { concept: 'arrays', questions: arraysAdvanced, difficulty: 'Advanced' },
        { concept: 'pointers', questions: pointersBeginner, difficulty: 'Beginner' },
        { concept: 'pointers', questions: pointersIntermediate, difficulty: 'Intermediate' },
        { concept: 'pointers', questions: pointersAdvanced, difficulty: 'Advanced' },
        { concept: 'functions', questions: functionsBeginner, difficulty: 'Beginner' },
        { concept: 'functions', questions: functionsIntermediate, difficulty: 'Intermediate' },
        { concept: 'functions', questions: functionsAdvanced, difficulty: 'Advanced' },
        { concept: 'oop', questions: oopBeginner, difficulty: 'Beginner' },
        { concept: 'oop', questions: oopIntermediate, difficulty: 'Intermediate' },
        { concept: 'oop', questions: oopAdvanced, difficulty: 'Advanced' },
    ];

    allQuestionSets.forEach(set => {
        set.questions.forEach(q => {
            questions.push({
                text: q.text,
                options: q.options,
                correctAnswer: q.correctAnswer,
                concept: set.concept,
                difficulty: set.difficulty
            });
        });
    });

    return questions;
}

const questions = generateQuestions();

const quizData = {
    topic: 'C++ Programming',
    description: 'Comprehensive Adaptive C++ Programming Quiz with large question bank',
    questions: questions
};

const filePath = path.join(__dirname, 'data', 'quizSeed.json');
fs.writeFileSync(filePath, JSON.stringify(quizData, null, 2));

console.log(`✅ Generated ${questions.length} total questions`);
console.log('📊 By difficulty:');
console.log('   Beginner:', questions.filter(q => q.difficulty === 'Beginner').length);
console.log('   Intermediate:', questions.filter(q => q.difficulty === 'Intermediate').length);
console.log('   Advanced:', questions.filter(q => q.difficulty === 'Advanced').length);
console.log('\n📊 By concept:');
const concepts = [...new Set(questions.map(q => q.concept))];
concepts.forEach(c => {
    console.log(`   ${c}: ${questions.filter(q => q.concept === c).length}`);
});