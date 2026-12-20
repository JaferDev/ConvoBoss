//POST: /M01087633/login
async function StartSession(value)
{
    try
    {
        const response = await fetch("/M01087633/login", {
            method: "POST",
            headers: { "Content-type": "application/json" },
            body: JSON.stringify({username: value})
        });
        if (!response.ok) return;

        const responseData = await response.json();
        if (responseData.username != true) console.log("ERROR", response);
    }
    catch(err){ console.log("Error" + err); }
}

//GET: M01087633/login
async function ReadSession()
{
    try
    {
        const response = await fetch("/M01087633/login");
        if (!response.ok) return;

        const responseData = await response.json();
        if (responseData.login) return await responseData.username;
        else return false;
    }
    catch(err) {console.log("Error" + err);}
}

/** Deletes the session and logs out user */
async function DeleteSession()
{
    try {
        const response = await fetch("/M01087633/login", {
            method: "DELETE",
        });
        if (!response.ok) return;
    }
    catch(err){ console.log("Error" + err); }
}

export {StartSession, ReadSession, DeleteSession};