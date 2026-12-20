import { GetDocument } from "./storagehandler.js";
/* Bunch of Miscellaneous possibly reusable functions */

/* Get first n elements in a shuffled array */
function GetFirstN(posts, numPosts)
{
    return ShuffleArray(posts).slice(0, numPosts);
}

/* Shuffles an array using Fischer-Yates Algorithm */
function ShuffleArray(array) 
{
    for (let i = array.length - 1; i >= 1; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

/* Truncates float value to 2 decimal points */
function TruncateDecimals(floatValue, decimalCount)
{
    let multiplier = Math.pow(10, decimalCount),
        adjustedNum = floatValue * multiplier,
        truncatedNum = Math[adjustedNum < 0 ? 'ceil' : 'floor'](adjustedNum);

    return truncatedNum / multiplier;
}

export {GetFirstN, ShuffleArray, TruncateDecimals};