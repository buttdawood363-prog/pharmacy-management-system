import React, { useState, useEffect, useCallback } from 'react';

import api, { errorText } from './api';



function CustomerComplaints() {

    const [myComplaints, setMyComplaints] = useState([]);

    const [complaintText, setComplaintText] = useState('');

    const userEmail = localStorage.getItem('email');



    const fetchMyComplaints = useCallback(async () => {

        try {

            const res = await api.get('/view_complaints');

            const filtered = res.data.filter(comp => comp.customerEmail === userEmail);

            setMyComplaints(filtered);

        } catch (error) {

            console.log(error);

        }

    }, [userEmail]);



    useEffect(() => {

        fetchMyComplaints();

    }, [fetchMyComplaints]);



    const submitComplaint = async (e) => {

        e.preventDefault();

        try {

            await api.post('/add_complaint', {

                customerEmail: userEmail,

                complaintText: complaintText

            });

            alert('Complaint Submitted Successfully');

            setComplaintText('');

            fetchMyComplaints();

        } catch (error) {

            alert(errorText(error, 'Error submitting complaint'));

        }

    };



    return (

        <>

            <div className="card" style={{marginBottom: '25px'}}>

                <h3>Submit a New Complaint</h3>

                <form onSubmit={submitComplaint}>

                    <div className="form-group">

                        <label>Describe your issue</label>

                        <textarea

                            rows="3"

                            style={{padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1'}}

                            value={complaintText}

                            onChange={(e) => setComplaintText(e.target.value)}

                            required

                        />

                    </div>

                    <button className="btn-primary" type="submit">Submit Complaint</button>

                </form>

            </div>



            <div className="card" style={{overflowX: 'auto'}}>

                <h3>My Previous Complaints</h3>

                {myComplaints.length === 0 ? (

                    <div className="empty-state">You have no complaints.</div>

                ) : (

                    <table className="data-table">

                        <thead>

                            <tr>

                                <th>Issue Summary</th>

                                <th>Admin Reply</th>

                                <th>Status</th>

                            </tr>

                        </thead>

                        <tbody>

                            {myComplaints.map((comp) => (

                                <tr key={comp._id}>

                                    <td>{comp.complaintText}</td>

                                    <td>{comp.answer ? comp.answer : 'Waiting for reply...'}</td>

                                    <td>

                                        <span className={`badge ${comp.answer ? 'badge-completed' : 'badge-pending'}`}>

                                            {comp.answer ? 'Resolved' : 'Pending'}

                                        </span>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                )}

            </div>

        </>

    );

}



export default CustomerComplaints; 

