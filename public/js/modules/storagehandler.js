/** POST: /M01087633/document*/
async function AppendStorage(document, value)
{
    try{
        const response = await fetch(`/M01087633/${document}`, {
            method: "POST",
            headers: { "Content-type": "application/json" },
            body: JSON.stringify(value)
        });
        if (!response.ok) return;
        
        const responseData = await response.json();
        console.log(responseData);
    }
    catch(err) {console.log("AppendStorage", err);}
}

function WriteStorage(value, key)
{
    localStorage[key] = JSON.stringify(value);
}

function ReadStorage(key)
{
    return JSON.parse(localStorage.getItem(key));
}

/**GET: /M01087633/document/?qid=idValue */
async function GetDocument(document, idValue, id)
{
    try{
        const response = await fetch(`/M01087633/${document}/q?${id}=${idValue}`);
        if (!response.ok) return;

        const responseData = await response.json();
        return await responseData;
    }
    catch(err) {console.log(err);}
}

function UpdateStorage(key, keyID, value, valueID)
{
    let values = ReadStorage(key);
    if (values === null) return;

    for(let i = 0; i < values.length; i++)
    {
        if (values[i][keyID] == valueID) 
        {
            values[i] = value;
            break;
        }
    }
    
    WriteStorage(values, key);
}

function DeleteStorage(key, keyID, value, valueID)
{
    let values = ReadStorage(key);
    if (values === null) return;

    values = values.filter(element => {element[keyID] != valueID});
    WriteStorage(values, key);
}

async function AJAXCreatePost(newPost)
{
    try{
        const response = await fetch("/M01087633/contents", {
            method: "POST",
            headers: { "Content-type": "application/json" },
            body: JSON.stringify(newPost)
        });
        if (!response.ok) return;
    }
    catch(err) {console.log("Create Post", err);}
}

export { AppendStorage, WriteStorage, ReadStorage, UpdateStorage, DeleteStorage, GetDocument, AJAXCreatePost };