import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const PERMISSIONS = [
  // User permissions
  { name: 'user:read', resource: 'user', action: 'read', description: 'Read user profiles' },
  { name: 'user:update', resource: 'user', action: 'update', description: 'Update own user profile' },
  { name: 'user:manage', resource: 'user', action: 'manage', description: 'Administer all users' },

  // Role & RBAC permissions
  { name: 'role:read', resource: 'role', action: 'read', description: 'View roles' },
  { name: 'role:manage', resource: 'role', action: 'manage', description: 'Create and assign roles' },
  { name: 'permission:read', resource: 'permission', action: 'read', description: 'View permissions' },
  { name: 'permission:manage', resource: 'permission', action: 'manage', description: 'Manage permissions' },

  // Admin permissions
  { name: 'admin:dashboard', resource: 'admin', action: 'read', description: 'View platform admin dashboard' },
  { name: 'report:read', resource: 'report', action: 'read', description: 'View financial and operational reports' },

  // Building permissions
  { name: 'building:read', resource: 'building', action: 'read', description: 'View buildings' },
  { name: 'building:create', resource: 'building', action: 'create', description: 'Create buildings' },
  { name: 'building:update', resource: 'building', action: 'update', description: 'Update buildings' },
  { name: 'building:delete', resource: 'building', action: 'delete', description: 'Delete buildings' },
  { name: 'building:approve', resource: 'building', action: 'approve', description: 'Approve or reject buildings' },

  // Unit permissions
  { name: 'unit:read', resource: 'unit', action: 'read', description: 'View units' },
  { name: 'unit:create', resource: 'unit', action: 'create', description: 'Create units' },
  { name: 'unit:update', resource: 'unit', action: 'update', description: 'Update units' },
  { name: 'unit:delete', resource: 'unit', action: 'delete', description: 'Delete units' },

  // Tenant permissions
  { name: 'tenant:read', resource: 'tenant', action: 'read', description: 'View tenants' },
  { name: 'tenant:create', resource: 'tenant', action: 'create', description: 'Create tenants' },
  { name: 'tenant:update', resource: 'tenant', action: 'update', description: 'Update tenants' },
  { name: 'tenant:delete', resource: 'tenant', action: 'delete', description: 'Delete tenants' },

  // Rent permissions
  { name: 'rent:read', resource: 'rent', action: 'read', description: 'View rent records' },
  { name: 'rent:create', resource: 'rent', action: 'create', description: 'Create rent records' },
  { name: 'rent:update', resource: 'rent', action: 'update', description: 'Update rent records' },
  { name: 'rent:delete', resource: 'rent', action: 'delete', description: 'Delete rent records' },

  // Utility permissions
  { name: 'utility:read', resource: 'utility', action: 'read', description: 'View utility bills' },
  { name: 'utility:create', resource: 'utility', action: 'create', description: 'Create utility bills' },
  { name: 'utility:update', resource: 'utility', action: 'update', description: 'Update utility bills' },
  { name: 'utility:delete', resource: 'utility', action: 'delete', description: 'Delete utility bills' },

  // Payment permissions
  { name: 'payment:read', resource: 'payment', action: 'read', description: 'View payments' },
  { name: 'payment:create', resource: 'payment', action: 'create', description: 'Create payments' },
  { name: 'payment:update', resource: 'payment', action: 'update', description: 'Update payments' },
  { name: 'payment:delete', resource: 'payment', action: 'delete', description: 'Delete payments' },

  // Maintenance permissions
  { name: 'maintenance:read', resource: 'maintenance', action: 'read', description: 'View maintenance requests' },
  { name: 'maintenance:create', resource: 'maintenance', action: 'create', description: 'Create maintenance requests' },
  { name: 'maintenance:update', resource: 'maintenance', action: 'update', description: 'Update maintenance requests' },
  { name: 'maintenance:delete', resource: 'maintenance', action: 'delete', description: 'Delete maintenance requests' },

  // Dispute permissions
  { name: 'dispute:read', resource: 'dispute', action: 'read', description: 'View disputes' },
  { name: 'dispute:create', resource: 'dispute', action: 'create', description: 'Create disputes' },
  { name: 'dispute:update', resource: 'dispute', action: 'update', description: 'Update disputes' },
  { name: 'dispute:delete', resource: 'dispute', action: 'delete', description: 'Delete disputes' },

  // Listing permissions (legacy support)
  { name: 'listing:read', resource: 'listing', action: 'read', description: 'Browse and search listings' },
  { name: 'listing:create', resource: 'listing', action: 'create', description: 'Create property listings' },
  { name: 'listing:update', resource: 'listing', action: 'update', description: 'Update own property listings' },
  { name: 'listing:delete', resource: 'listing', action: 'delete', description: 'Delete own property listings' },
  { name: 'listing:manage', resource: 'listing', action: 'manage', description: 'Moderate all property listings' },

  // Booking permissions (legacy support)
  { name: 'booking:create', resource: 'booking', action: 'create', description: 'Submit rental application / booking' },
  { name: 'booking:read', resource: 'booking', action: 'read', description: 'View bookings' },
  { name: 'booking:update', resource: 'booking', action: 'update', description: 'Update booking status' },
  { name: 'booking:manage', resource: 'booking', action: 'manage', description: 'Manage and moderate all bookings' },

  // Inquiry / Chat permissions (legacy support)
  { name: 'inquiry:create', resource: 'inquiry', action: 'create', description: 'Send inquiries' },
  { name: 'inquiry:read', resource: 'inquiry', action: 'read', description: 'Read inquiries' },
  { name: 'inquiry:manage', resource: 'inquiry', action: 'manage', description: 'Moderate all inquiries' },

  // Audit permissions
  { name: 'audit:read', resource: 'audit', action: 'read', description: 'View audit logs' },
];

async function main() {
  console.log('Seeding dynamic RBAC permissions...');
  for (const perm of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { name: perm.name },
      update: { description: perm.description },
      create: perm,
    });
  }

  console.log('Seeding default roles...');
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: { description: 'System Administrator with full access' },
    create: {
      name: 'ADMIN',
      description: 'System Administrator with full access',
      isSystem: true,
    },
  });

  const landlordRole = await prisma.role.upsert({
    where: { name: 'LANDLORD' },
    update: { description: 'Property Owner / Landlord' },
    create: {
      name: 'LANDLORD',
      description: 'Property Owner / Landlord',
      isSystem: true,
    },
  });

  const tenantRole = await prisma.role.upsert({
    where: { name: 'TENANT' },
    update: { description: 'Regular User / Tenant seeking properties' },
    create: {
      name: 'TENANT',
      description: 'Regular User / Tenant seeking properties',
      isSystem: true,
    },
  });

  const caretakerRole = await prisma.role.upsert({
    where: { name: 'CARETAKER' },
    update: { description: 'Building Caretaker managing maintenance and meters' },
    create: {
      name: 'CARETAKER',
      description: 'Building Caretaker managing maintenance and meters',
      isSystem: true,
    },
  });

  console.log('Binding permissions to roles...');
  const allPermissions = await prisma.permission.findMany();

  // Admin gets all permissions
  for (const p of allPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: adminRole.id, permissionId: p.id } },
      update: {},
      create: { roleId: adminRole.id, permissionId: p.id },
    });
  }

  // Landlord (Owner) permissions
  const landlordPermNames = [
    'listing:create',
    'listing:read',
    'listing:update',
    'listing:delete',
    'booking:read',
    'booking:update',
    'inquiry:create',
    'inquiry:read',
    'user:read',
    'user:update',
    'building:read',
    'building:create',
    'building:update',
    'building:delete',
    'unit:read',
    'unit:create',
    'unit:update',
    'unit:delete',
    'tenant:read',
    'tenant:create',
    'tenant:update',
    'tenant:delete',
    'rent:read',
    'rent:create',
    'rent:update',
    'rent:delete',
    'utility:read',
    'utility:create',
    'utility:update',
    'utility:delete',
    'payment:read',
    'payment:create',
    'payment:update',
    'payment:delete',
    'maintenance:read',
    'maintenance:create',
    'maintenance:update',
    'maintenance:delete',
    'dispute:read',
    'dispute:create',
    'dispute:update',
    'dispute:delete',
    'report:read',
  ];
  for (const p of allPermissions.filter((x) => landlordPermNames.includes(x.name))) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: landlordRole.id, permissionId: p.id } },
      update: {},
      create: { roleId: landlordRole.id, permissionId: p.id },
    });
  }

  // Caretaker permissions
  const caretakerPermNames = [
    'building:read',
    'unit:read',
    'tenant:read',
    'maintenance:read',
    'maintenance:create',
    'maintenance:update',
    'maintenance:delete',
    'utility:create',
    'utility:read',
    'utility:update',
    'payment:read',
    'payment:create',
    'rent:read',
    'rent:create',
    'rent:update',
    'user:read',
    'user:update',
  ];
  for (const p of allPermissions.filter((x) => caretakerPermNames.includes(x.name))) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: caretakerRole.id, permissionId: p.id } },
      update: {},
      create: { roleId: caretakerRole.id, permissionId: p.id },
    });
  }

  // Tenant permissions
  const tenantPermNames = [
    'listing:read',
    'booking:create',
    'booking:read',
    'inquiry:create',
    'inquiry:read',
    'user:read',
    'user:update',
    'building:read',
    'unit:read',
    'rent:read',
    'utility:read',
    'payment:create',
    'payment:read',
    'maintenance:create',
    'maintenance:read',
    'dispute:create',
    'dispute:read',
  ];
  for (const p of allPermissions.filter((x) => tenantPermNames.includes(x.name))) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: tenantRole.id, permissionId: p.id } },
      update: {},
      create: { roleId: tenantRole.id, permissionId: p.id },
    });
  }

  console.log('Seeding default users...');
  const hashedPassword = await bcrypt.hash('Admin@123456', 10);
  const landlordPassword = await bcrypt.hash('Landlord@123456', 10);
  const caretakerPassword = await bcrypt.hash('Caretaker@123456', 10);
  const tenantPassword = await bcrypt.hash('Tenant@123456', 10);

  // 1. Admin
  await prisma.user.upsert({
    where: { email: 'admin@tolet.com' },
    update: {
      firstName: 'System',
      lastName: 'Administrator',
      phone: '+1234567890',
      isVerified: true,
      isActive: true,
      roleId: adminRole.id,
    },
    create: {
      email: 'admin@tolet.com',
      password: hashedPassword,
      firstName: 'System',
      lastName: 'Administrator',
      phone: '+1234567890',
      isVerified: true,
      isActive: true,
      roleId: adminRole.id,
    },
  });

  // 2. Landlord (Owner)
  const landlordUser = await prisma.user.upsert({
    where: { email: 'landlord@tolet.com' },
    update: {
      firstName: 'John',
      lastName: 'Landlord',
      phone: '+1987654321',
      isVerified: true,
      isActive: true,
      roleId: landlordRole.id,
    },
    create: {
      email: 'landlord@tolet.com',
      password: landlordPassword,
      firstName: 'John',
      lastName: 'Landlord',
      phone: '+1987654321',
      isVerified: true,
      isActive: true,
      roleId: landlordRole.id,
    },
  });

  // 3. Caretaker
  await prisma.user.upsert({
    where: { email: 'caretaker@tolet.com' },
    update: {
      firstName: 'Rahim',
      lastName: 'Caretaker',
      phone: '+1555666777',
      isVerified: true,
      isActive: true,
      roleId: caretakerRole.id,
    },
    create: {
      email: 'caretaker@tolet.com',
      password: caretakerPassword,
      firstName: 'Rahim',
      lastName: 'Caretaker',
      phone: '+1555666777',
      isVerified: true,
      isActive: true,
      roleId: caretakerRole.id,
    },
  });

  // 4. Tenant
  await prisma.user.upsert({
    where: { email: 'tenant@tolet.com' },
    update: {
      firstName: 'Alice',
      lastName: 'Tenant',
      phone: '+1122334455',
      isVerified: true,
      isActive: true,
      roleId: tenantRole.id,
    },
    create: {
      email: 'tenant@tolet.com',
      password: tenantPassword,
      firstName: 'Alice',
      lastName: 'Tenant',
      phone: '+1122334455',
      isVerified: true,
      isActive: true,
      roleId: tenantRole.id,
    },
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
