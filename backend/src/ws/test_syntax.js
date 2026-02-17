function handleMessage(socket, data) {
    let message;
    try {
        message = JSON.parse(data.toString());
    } catch (e) {
        console.log('Error');
        return;
    }
}
console.log('Syntax OK');
