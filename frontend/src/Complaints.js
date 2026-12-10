import React, { useState, useEffect } from 'react';

import api, { errorText } from './api';



function Complaints() {

    const [complaints, setComplaints] = useState([]);



    useEffect(() => {

        fetchComplaints();

    }, []);



    const fetchComplaints = async () => {

        try {

            const res = await api.get('/view_complaints');

            setComplaints(res.data);

        } catch (error) {

            console.log(error);

        }

    };



    const handleAnswer = async (id) => {

        const answer = prompt("Enter your reply to the customer:");

        if (answer) {

            try {

                await api.post('/answer_complaint', { id, answer });

                alert('Answer Submitted');

                fetchComplaints();

            } catch (error) {

                alert(errorText(error, 'Error submitting answer'));

            }

        }

    };



    return (

        <div className="card" style={{overflowX: 'auto'}}>

            <h3>Customer Complaints</h3>

            {complaints.length === 0 ? (

                <div className="empty-state">Hooray! No complaints right now. Everything is running smoothly.</div>

            ) : (

                <table className="data-table">

                    <thead>

                        <tr>

                            <th>Customer Email</th>

                            <th>Issue Summary</th>

                            <th>Reply Status</th>

                            <th>Action</th>

                        </tr>

                    </thead>

                    <tbody>

                        {complaints.map((comp) => (

                            <tr key={comp._id}>

                                <td>{comp.customerEmail}</td>

                                <td>{comp.complaintText}</td>

                                <td>

                                    <span className={`badge ${comp.answer ? 'badge-completed' : 'badge-pending'}`}>

                                        {comp.answer ? 'Answered' : 'Pending'}

                                    </span>

                                </td>

                                <td>

                                    {!comp.answer && (

                                        <button className="action-btn btn-add" onClick={() => handleAnswer(comp._id)}>Reply</button>

                                    )}

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            )}

        </div>

    );

}



export default Complaints; 