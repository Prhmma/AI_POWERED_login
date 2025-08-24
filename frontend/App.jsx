import React, { useState } from "react";
import { Container, Box, Typography, TextField, Button, Paper, Alert } from "@mui/material";
import LoginIcon from '@mui/icons-material/Login';

const API_URL = "http://localhost:8000/api/parse";

export default function App() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input })
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setResult({ success: false, message: "API error!", joke: "Even the API is laughing at this design." });
    }
    setLoading(false);
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={6} sx={{ p: 4, borderRadius: 4, background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
        <Box display="flex" alignItems="center" mb={2}>
          <LoginIcon color="primary" sx={{ fontSize: 40, mr: 1 }} />
          <Typography variant="h4" fontWeight={700}>Bad LLM Login Demo</Typography>
        </Box>
        <Typography variant="body1" color="text.secondary" mb={2}>
          Type your login intent below. Example: <br />
          <i>"my username is VeryAIEnthusiasticPerson and my password is 1234 and I want to login"</i><br />
        </Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Type your login or password change request"
            value={input}
            onChange={e => setInput(e.target.value)}
            multiline
            minRows={2}
            maxRows={4}
            variant="outlined"
            sx={{ mb: 2 }}
            disabled={loading}
          />
          <Button
            type="submit"
            variant="contained"
            color="primary"
            size="large"
            fullWidth
            disabled={loading || !input.trim()}
            endIcon={<LoginIcon />}
          >
            {loading ? "Thinking..." : "Send to LLM"}
          </Button>
        </form>
        {result && (
          <Box mt={3}>
            <Alert severity={result.success ? "success" : "error"}>
              {result.message}
              <br /><b>{result.joke}</b>
            </Alert>
          </Box>
        )}
      </Paper>
    </Container>
  );
}
