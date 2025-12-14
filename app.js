 let currentExpression = '';
        let lastResult = '';
        
        function appendValue(value) {
            const display = document.getElementById('display');
            const expressionDisplay = document.getElementById('expression');
            
            // Replace operator symbols for display
            let displayValue = value;
            if (value === '*') displayValue = '×';
            if (value === '/') displayValue = '÷';
            
            // If display shows a result and user inputs a number, start fresh
            if (lastResult !== '' && !isOperator(value) && display.value === lastResult) {
                currentExpression = value;
                display.value = value;
                expressionDisplay.textContent = '';
                lastResult = '';
                return;
            }
            
            // If display shows a result and user inputs an operator, use the result
            if (lastResult !== '' && isOperator(value) && display.value === lastResult) {
                currentExpression = lastResult + value;
                expressionDisplay.textContent = lastResult;
                display.value = value;
                lastResult = '';
                return;
            }
            
            // If current display is 0 and user inputs a number, replace 0
            if (display.value === '0' && !isOperator(value) && value !== '.') {
                currentExpression = value;
                display.value = value;
                return;
            }
            
            // Handle operator input
            if (isOperator(value)) {
                // Prevent two operators in a row
                const lastChar = currentExpression.slice(-1);
                if (isOperator(lastChar)) {
                    // Replace the last operator with new one
                    currentExpression = currentExpression.slice(0, -1) + value;
                    expressionDisplay.textContent = currentExpression.slice(0, -1);
                    display.value = displayValue;
                    return;
                }
                
                expressionDisplay.textContent = currentExpression;
                currentExpression += value;
                display.value = displayValue;
                return;
            }
            
            // Handle decimal point
            if (value === '.') {
                // Check if current number already has a decimal point
                const parts = currentExpression.split(/[\+\-\*\/]/);
                const currentNumber = parts[parts.length - 1];
                
                if (currentNumber.includes('.')) {
                    return; // Already has decimal, ignore
                }
            }
            
            // Append the value
            currentExpression += value;
            display.value = currentExpression;
        }
        
        function isOperator(char) {
            return ['+', '-', '*', '/', '%'].includes(char);
        }
        
        function clearAll() {
            document.getElementById('display').value = '0';
            document.getElementById('expression').textContent = '';
            currentExpression = '';
            lastResult = '';
        }
        
        function backspace() {
            const display = document.getElementById('display');
            
            if (lastResult !== '') {
                clearAll();
                return;
            }
            
            if (currentExpression.length > 0) {
                currentExpression = currentExpression.slice(0, -1);
                display.value = currentExpression || '0';
                
                // Update expression display
                const expressionDisplay = document.getElementById('expression');
                expressionDisplay.textContent = '';
                
                // Find last operator in the remaining expression
                const lastOperatorIndex = Math.max(
                    currentExpression.lastIndexOf('+'),
                    currentExpression.lastIndexOf('-'),
                    currentExpression.lastIndexOf('*'),
                    currentExpression.lastIndexOf('/'),
                    currentExpression.lastIndexOf('%')
                );
                
                if (lastOperatorIndex !== -1) {
                    expressionDisplay.textContent = currentExpression.substring(0, lastOperatorIndex + 1);
                }
            } else {
                display.value = '0';
            }
        }
        
        function calculate() {
            const display = document.getElementById('display');
            const expressionDisplay = document.getElementById('expression');
            
            if (!currentExpression) return;
            
            try {
                // Replace display operators with JS operators
                let calcExpression = currentExpression.replace(/×/g, '*').replace(/÷/g, '/');
                
                // Handle percentage calculation
                calcExpression = calcExpression.replace(/(\d+(\.\d+)?)%/g, '($1/100)');
                
                // Evaluate the expression
                let result = eval(calcExpression);
                
                // Round to avoid floating point precision issues
                result = Math.round(result * 100000000) / 100000000;
                
                // Display result
                display.value = result.toString();
                expressionDisplay.textContent = currentExpression + ' =';
                lastResult = result.toString();
                currentExpression = result.toString();
            } catch (error) {
                display.value = 'Error';
                expressionDisplay.textContent = '';
                currentExpression = '';
                lastResult = '';
                
                // Reset after 1.5 seconds
                setTimeout(() => {
                    display.value = '0';
                }, 1500);
            }
        }
        
        // Keyboard support
        document.addEventListener('keydown', function(event) {
            const key = event.key;
            
            // Numbers
            if (key >= '0' && key <= '9') {
                appendValue(key);
            }
            // Operators
            else if (['+', '-', '*', '/', '%'].includes(key)) {
                appendValue(key);
            }
            // Decimal point
            else if (key === '.') {
                appendValue('.');
            }
            // Equals or Enter
            else if (key === '=' || key === 'Enter') {
                event.preventDefault();
                calculate();
            }
            // Backspace
            else if (key === 'Backspace') {
                backspace();
            }
            // Escape (clear all)
            else if (key === 'Escape' || key === 'Delete') {
                clearAll();
            }
        });
        
        // Initialize display
        document.getElementById('display').value = '0';