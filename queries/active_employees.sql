SELECT employeeId, employeeName, role
FROM Employee
WHERE currentStatus = 'Active'
ORDER BY role DESC, employeeName;
