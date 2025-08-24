import React, { useState, useRef, useMemo } from "react";
import { Container, Box, Typography, TextField, Button, Paper, Alert, Stack, Tooltip } from "@mui/material";
import HackerSteps from "./HackerSteps";
import LoginIcon from '@mui/icons-material/Login';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import BoltIcon from '@mui/icons-material/Bolt';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

const API_URL = "http://localhost:8000/api/parse";

export default function App() {
	   const [input, setInput] = useState("");
	   const [result, setResult] = useState(null);
	   const [loading, setLoading] = useState(false);
	   const [showResult, setShowResult] = useState(false);
	   const stepsCountRef = useRef(0);
		const hackerStepsMemo = useMemo(() => {
			if (!result || !result.pipeline) return [];
			return [
				 `System Prompt:`,
				 ...result.pipeline.system_msg.split('\n').map(l => '  ' + l),
				 '',
				 `User Prompt:`,
				 ...result.pipeline.user_msg.split('\n').map(l => '  ' + l),
				 '',
				 `LLM Output:`,
				 ...result.pipeline.llm_output.split('\n').map(l => '  ' + l),
				 '',
				 ...result.pipeline.backend_log
			];
		}, [result]);


	const handleSubmit = async (e) => {
	   e.preventDefault();
	   setLoading(true);
	   setResult(null);
	   setShowResult(false);
	   try {
		   const res = await fetch(API_URL, {
			   method: "POST",
			   headers: { "Content-Type": "application/json" },
			   body: JSON.stringify({ text: input })
		   });
		   const data = await res.json();
		   setResult(data);
		   // Calculate steps count for animation
			  if (data && data.pipeline) {
				  const stepsArr = [
						`System Prompt:`,
						...data.pipeline.system_msg.split('\n').map(l => '  ' + l),
						'',
						`User Prompt:`,
						...data.pipeline.user_msg.split('\n').map(l => '  ' + l),
						'',
						`LLM Output:`,
						...data.pipeline.llm_output.split('\n').map(l => '  ' + l),
						'',
						...data.pipeline.backend_log
				  ];
				  stepsCountRef.current = stepsArr.length;
				  // Show result after all steps animate (200ms per step)
				  setTimeout(() => setShowResult(true), stepsArr.length * 200 + 400);
			  } else {
				  setShowResult(true);
			  }
	   } catch (err) {
		   setResult({ success: false, message: "API error!", joke: "Even the API is laughing at this design." });
		   setShowResult(true);
	   }
	   setLoading(false);
	};

	   return (
		   <Box sx={{
			   display: 'flex',
			   minHeight: '100vh',
			   background: 'radial-gradient(ellipse at 60% 40%, #181c2f 70%, #0a0a13 100%)',
			   position: 'relative',
			   color: '#e0e0e0',
			   overflow: 'hidden',
		   }}>
			   {/* Hacker-movie pipeline animation as full-page background */}
			   {result && result.pipeline && (
				   <Box sx={{
					   position: 'fixed',
					   left: 0,
					   top: 0,
					   width: '100vw',
					   height: '100vh',
					   zIndex: 0,
					   display: 'flex',
					   justifyContent: 'center',
					   alignItems: 'center',
					   pointerEvents: 'none',
					   overflow: 'hidden',
				   }}>
					   <HackerSteps
						   steps={hackerStepsMemo}
						   open={!!result}
						   speed={200}
						   style={{
							   background: 'none',
							   border: 'none',
							   boxShadow: 'none',
							   minWidth: '80%',
							   maxWidth: 900,
							   margin: '0 auto',
							   pointerEvents: 'none',
							   opacity: 0.32,
							   filter: 'blur(2.5px) brightness(1.5)',
							   fontSize: 38,
							   fontWeight: 700,
							   color: '#00fff7',
							   textShadow: '0 0 32px #00fff7, 0 0 8px #39FF14',
							   userSelect: 'none',
						   }}
					   />
				   </Box>
			   )}
			   <Container maxWidth="sm" sx={{ mt: 8, mb: 8, position: 'relative', zIndex: 2 }}>
				   <Paper elevation={8} sx={{
					   p: 4,
					   borderRadius: 4,
					   background: 'linear-gradient(135deg, rgba(24,28,47,0.72) 60%, rgba(35,36,58,0.68) 100%)',
					   boxShadow: '0 0 32px 0 #00fff7',
					   border: '1.5px solid #00fff7',
					   position: 'relative',
					   overflow: 'visible',
					   backdropFilter: 'blur(2px)',
				   }}>
					   <Box display="flex" alignItems="center" mb={2}>
						   <AutoAwesomeIcon sx={{ fontSize: 38, color: '#00fff7', mr: 1, filter: 'drop-shadow(0 0 8px #00fff7)' }} />
						   <LoginIcon sx={{ fontSize: 40, color: '#fff', mr: 1, filter: 'drop-shadow(0 0 8px #00fff7)' }} />
						   <SmartToyIcon sx={{ fontSize: 38, color: '#39FF14', mr: 1, filter: 'drop-shadow(0 0 8px #39FF14)' }} />
						   <BoltIcon sx={{ fontSize: 38, color: '#FFD700', mr: 1, filter: 'drop-shadow(0 0 8px #FFD700)' }} />
						   <Typography variant="h4" fontWeight={700} sx={{ letterSpacing: 2, textShadow: '0 2px 16px #00fff7', color: '#fff' }}>
							   AI POWERED Login Demo
						   </Typography>
					   </Box>
					   <Typography variant="body1" sx={{ color: '#b0eaff', mb: 2 }}>
						   Type your login intent below. Example: <br />
						   <i style={{ color: '#39FF14' }}>
							   "my username is VeryAIEnthusiasticPerson and my password is 1234 and I want to login"
						   </i><br />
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
							   variant="filled"
							   sx={{
								   mb: 2,
								   background: '#23243a',
								   borderRadius: 2,
								   input: { color: '#fff' },
								   textarea: { color: '#fff' },
								   label: { color: '#00fff7' },
								   '& .MuiFilledInput-root': {
									   background: '#23243a',
									   color: '#fff',
								   },
								   '& .MuiFilledInput-underline:before': {
									   borderBottomColor: '#00fff7',
								   },
								   '& .MuiFilledInput-underline:after': {
									   borderBottomColor: '#39FF14',
								   },
							   }}
							   InputLabelProps={{ style: { color: '#00fff7' } }}
							   disabled={loading}
						   />
						   <Tooltip title="This button is so AI-powered, it glows!">
							   <span style={{ display: 'block' }}>
								   <Button
									   type="submit"
									   variant="contained"
									   color="secondary"
									   size="large"
									   fullWidth
									   disabled={loading || !input.trim()}
									   endIcon={<>
										   <SmartToyIcon sx={{ color: '#39FF14', mr: 0.5, filter: 'drop-shadow(0 0 8px #39FF14)' }} />
										   <BoltIcon sx={{ color: '#FFD700', filter: 'drop-shadow(0 0 8px #FFD700)' }} />
									   </>}
									   sx={{
										   fontWeight: 900,
										   fontSize: 22,
										   letterSpacing: 2,
										   background: 'linear-gradient(90deg, #00fff7 0%, #23243a 100%)',
										   color: '#fff',
										   boxShadow: '0 0 32px 0 #00fff7',
										   textShadow: '0 2px 8px #00fff7',
										   mb: 1,
										   border: '1.5px solid #00fff7',
										   '&:hover': {
											   background: 'linear-gradient(90deg, #23243a 0%, #00fff7 100%)',
											   boxShadow: '0 0 48px 8px #00fff7',
										   }
									   }}
								   >
									   {loading ? "Thinking..." : "AI POWERED LOGIN"}
								   </Button>
							   </span>
						   </Tooltip>
					   </form>
					  {/* (HackerSteps background moved to main page) */}
					   {result && showResult && (
						  <Box mt={3}>
							  <Alert severity={result.success ? "success" : "error"} sx={{
								  background: result.success ? '#1e2d1e' : '#2d1e1e',
								  color: result.success ? '#39FF14' : '#FFD700',
								  border: result.success ? '1.5px solid #39FF14' : '1.5px solid #FFD700',
								  fontWeight: 700,
								  fontSize: 18,
								  boxShadow: '0 0 16px 0 #00fff7',
							  }}>
								  {result.message}
								  <br /><b>{result.joke}</b>
							  </Alert>
						  </Box>
					   )}
				   </Paper>
			   </Container>
		   </Box>
	   );
}
// ...existing code from App.jsx...