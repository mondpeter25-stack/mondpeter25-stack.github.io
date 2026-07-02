document.getElementById('calculate-btn').addEventListener('click', calculateGrades);

// Helper function to safely parse explicit fractions (like 14.5/20) or raw decimals
function parseFraction(inputStr) {
    const trimmed = inputStr.trim();
    if (!trimmed) return null;

    if (trimmed.includes('/')) {
        const parts = trimmed.split('/');
        if (parts.length === 2) {
            const numerator = parseFloat(parts[0]);
            const denominator = parseFloat(parts[1]);
            if (!isNaN(numerator) && !isNaN(denominator) && denominator !== 0) {
                return numerator / denominator; // Yields a decimal factor (e.g. 0.75)
            }
        }
        return null; // Invalid fraction layout
    }

    // Fallback if user just type a direct decimal/integer percentage score out of 100
    const rawNum = parseFloat(trimmed);
    if (!isNaN(rawNum)) {
        return rawNum <= 1 ? rawNum : rawNum / 100;
    }
    return null;
}

function calculateCategory(idsArray, weightValue) {
    let totalFactor = 0;
    let countedItems = 0;

    idsArray.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            const factor = parseFraction(element.value);
            if (factor !== null) {
                totalFactor += factor;
                countedItems++;
            }
        }
    });

    // If no values were provided in the category, it won't contribute
    if (countedItems === 0) return { earnedScorePercentage: 0, weightedContribution: 0, active: false };

    // Average factor of the inputs in this category
    const averageFactor = totalFactor / countedItems; 
    const earnedScorePercentage = averageFactor * 100; // score out of 100% for that individual tier
    const weightedContribution = averageFactor * weightValue;

    return { earnedScorePercentage, weightedContribution, active: true };
}

function getLetterGrade(percentage) {
    if (percentage >= 95) return 'A+';
    if (percentage >= 90) return 'A';    
    if (percentage >= 85) return 'A-';
    if (percentage >= 80) return 'B+';
    if (percentage >= 75) return 'B';    
    if (percentage >= 70) return 'B-';
    if (percentage >= 65) return 'C+';
    if (percentage >= 60) return 'C'; 
    if (percentage >= 55) return 'C-';
    if (percentage >= 50) return 'D+';
    if (percentage >= 45) return 'D';
    if (percentage >= 40) return 'D-';
    return 'F';
}

function calculateGrades() {
    // 1. Define configuration mapping
    const categories = [
        { name: 'Tests', weightId: 'test-weight', inputs: ['test1', 'test2', 'test3', 'test4'] },
        { name: 'Quizzes', weightId: 'quiz-weight', inputs: ['quiz1', 'quiz2', 'quiz3', 'quiz4'] },
        { name: 'Assignments', weightId: 'assignment-weight', inputs: ['assign1', 'assign2', 'assign3', 'assign4'] },
        { name: 'Projects', weightId: 'project-weight', inputs: ['project1', 'project2', 'project3', 'project4'] },
        { name: 'Exams', weightId: 'exam-weight', inputs: ['exam1', 'exam2', 'exam3', 'exam4'] }
    ];

    let totalCalculatedWeight = 0;
    let absoluteOverallScore = 0;
    let breakdownHTML = '';

    // 2. Loop and process weights and fields
    categories.forEach(cat => {
        const weightInput = document.getElementById(cat.weightId);
        const weight = parseFloat(weightInput.value) || 0;

        const result = calculateCategory(cat.inputs, weight);

        if (result.active) {
            totalCalculatedWeight += weight;
            absoluteOverallScore += result.weightedContribution;
            
            breakdownHTML += `<li><strong>${cat.name}:</strong> Average Score: ${result.earnedScorePercentage.toFixed(2)}% | Contributed: ${result.weightedContribution.toFixed(2)}% out of allowed ${weight}%</li>`;
        } else {
            breakdownHTML += `<li><strong>${cat.name}:</strong> No inputs provided (Skipped)</li>`;
        }
    });

    // 3. Prevent mathematical anomalies if total weights don't equal 100%
    let finalNormalizedPercentage = 0;
    if (totalCalculatedWeight > 0) {
        // Scaling standard back to traditional 100% grid relative to weights used
        finalNormalizedPercentage = (absoluteOverallScore / totalCalculatedWeight) * 100;
    }

    // 4. Print outputs back to UI view
    document.getElementById('breakdown-list').innerHTML = breakdownHTML;
    document.getElementById('overall-percentage').innerText = finalNormalizedPercentage.toFixed(2) + '%';
    document.getElementById('letter-grade').innerText = getLetterGrade(finalNormalizedPercentage);
    
    // Reveal results block
    document.getElementById('results-section').classList.remove('hidden');
}
