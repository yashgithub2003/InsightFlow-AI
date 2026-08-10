import React, { useEffect, useState } from 'react'
import Dashboard from './Dashboard';
import axios from 'axios';
import Report from './Report';

const MainPage = () => {
    const [data, setData] = useState({ url: "", query: "" })
    const [loading, setLoading] = useState(false)
    const [response, setResponse] = useState(null)
    const handleChange = (e) => {
        setData({
            ...data,
            [e.target.name]: e.target.value
        });
    };
    useEffect(() => {
        console.log("Visualization updated:", response);
    }, [response]);
    const handleSubmit = async () => {
        try {
            setLoading(true);
    
            console.log("API URL:", `${import.meta.env.VITE_HOST_URL}/chat`);
            console.log("Sending data:", data);
    
            const res = await axios.post(
                `${import.meta.env.VITE_HOST_URL}/chat`,
                data
            );
    
            console.log("Response:", res.data);
    
            if (res.data.success) {
                setResponse(res.data.data);
            }
        } catch (e) {
            console.error("API ERROR:", e);
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className='w-screen h-full flex flex-col gap-4 px-20'>
            <input type='text' name="url" value={data.url} onChange={handleChange} placeholder='Enter your database link' className='w-full h-14 bg-gray-400 rounded-md p-5 outline-none hover:bg-gray-500'></input>
            <input type='text' name="query" value={data.query} onChange={handleChange} placeholder='Enter user query' className='w-full h-14 bg-gray-400 rounded-md p-5 outline-none hover:bg-gray-500'></input>
            <button className="bg-gray-500 w-30 h-14 rounded-md mx-[46%]" onClick={handleSubmit} disabled={loading}>{loading ? "Processing" : "Submit"}</button>
            {response && (
                <>
                    <Dashboard data={response.visualizations} />
                    <Report
                        summary={response.summary}
                        report={response.answer}
                    />
                </>
            )}        
        </div>
    )
}
export default MainPage