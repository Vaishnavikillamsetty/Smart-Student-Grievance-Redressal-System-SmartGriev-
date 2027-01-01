// Global variable to store current grievance ID
let currentGrievanceId = null;
let allGrievances = [];

// Modal functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// View details function
function viewDetails(id) {
    currentGrievanceId = id;
    const grievance = allGrievances.find(g => g.id === id);

    if (!grievance) {
        alert('Grievance not found');
        return;
    }

    // Populate details
    const detailsHTML = `
        <div class="detail-row">
            <div class="detail-label">Grievance ID</div>
            <div class="detail-value">#${grievance.id}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Category</div>
            <div class="detail-value">${esc(grievance.category)}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Student</div>
            <div class="detail-value">${esc(grievance.student_name)} ${grievance.student_roll_number !== 'Anonymous' ? `(${esc(grievance.student_roll_number)})` : ''}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Email</div>
            <div class="detail-value">${esc(grievance.student_email)}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Description</div>
            <div class="detail-value">${esc(grievance.description)}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Priority</div>
            <div class="detail-value">
                <span class="badge badge-${grievance.priority}">${grievance.priority.toUpperCase()}</span>
            </div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Current Status</div>
            <div class="detail-value">
                <span class="badge badge-${grievance.status}">${grievance.status.toUpperCase()}</span>
            </div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Submitted On</div>
            <div class="detail-value">${new Date(grievance.created_at).toLocaleString()}</div>
        </div>
        ${grievance.deadline ? `
        <div class="detail-row">
            <div class="detail-label">Deadline</div>
            <div class="detail-value">${new Date(grievance.deadline).toLocaleString()}</div>
        </div>
        ` : ''}
        ${grievance.image_url ? `
        <div class="detail-row">
            <div class="detail-label">Attachment</div>
            <div class="detail-value">
                <img loading="lazy" src="${esc(grievance.image_url)}" alt="Grievance image" class="evidence">
            </div>
        </div>
        ` : ''}
    `;

    document.getElementById('grievanceDetails').innerHTML = detailsHTML;
    document.getElementById('statusSelect').value = grievance.status;

    openModal('viewModal');
}

// Update status function
async function updateStatus() {
    const newStatus = document.getElementById('statusSelect').value;

    try {
        const response = await fetch(`/api/grievances/${currentGrievanceId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: newStatus })
        });

        if (!response.ok) {
            throw new Error('Failed to update status');
        }

        alert('Status updated successfully!');
        closeModal('viewModal');
        loadGrievances(); // Reload the list

    } catch (error) {
        console.error('Error updating status:', error);
        alert('Failed to update status: ' + error.message);
    }
}

// Forward to principal/domain function
function forwardToPrincipal(id) {
    currentGrievanceId = id;
    document.getElementById('forwardTo').value = '';
    document.getElementById('forwardRemarks').value = '';
    openModal('forwardModal');
}

// Submit forward function
async function submitForward() {
    const forwardTo = document.getElementById('forwardTo').value;
    const remarks = document.getElementById('forwardRemarks').value;

    if (!forwardTo) {
        alert('Please select a recipient');
        return;
    }

    try {
        // TODO: Implement forward API endpoint
        alert(`Forwarding grievance #${currentGrievanceId} to ${forwardTo}\nRemarks: ${remarks || 'None'}\n\nAPI endpoint coming soon!`);
        closeModal('forwardModal');

    } catch (error) {
        console.error('Error forwarding grievance:', error);
        alert('Failed to forward grievance: ' + error.message);
    }
}
