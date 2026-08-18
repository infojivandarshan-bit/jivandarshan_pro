// Permissions that all staff (editors) have by default
const DEFAULT_STAFF_PERMISSIONS = ['enrollments:view', 'products:view', 'payments:view'];

/**
 * Checks if a user has a specific permission.
 * 
 * @param {Object} user - The user object (from auth context/state)
 * @param {string} permission - The permission to check (e.g., 'courses:create', 'blogs:delete')
 * @returns {boolean} - Returns true if the user has the permission or is an admin
 */
export const hasPermission = (user, permission) => {
    if (!user) return false;
    
    // Admins have all permissions
    if (user.role === 'admin') return true;
    
    // Check if user has the specific permission (explicit or default)
    if (user.role === 'editor') {
        const hasExplicit = user.permissions && Array.isArray(user.permissions) && user.permissions.includes(permission);
        const isDefault = DEFAULT_STAFF_PERMISSIONS.includes(permission);
        return hasExplicit || isDefault;
    }
    
    return false;
};

// Common permission checks helper
export const can = (user) => ({
    view: (module) => hasPermission(user, `${module}:view`),
    create: (module) => hasPermission(user, `${module}:create`),
    update: (module) => hasPermission(user, `${module}:update`),
    delete: (module) => hasPermission(user, `${module}:delete`),
});
