import React from 'react';
import { Button } from 'qr-chunker';

const App = () => {
    return (
        <div>
            <Button variant="primary" size="large" onClick={() => alert('Button clicked!')}>hello</Button>
        </div>
    );
};

export default App;