import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const MESSAGES_STORAGE_KEY = 'platform_messages';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [allUsers, setAllUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [pendingProducts, setPendingProducts] = useState([]);
  const [validatedProducts, setValidatedProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState('');
  const [inboxMessages, setInboxMessages] = useState([]);
  const [salesPoints, setSalesPoints] = useState([]);
  const [salesProducts, setSalesProducts] = useState([]);
  const [salesLoading, setSalesLoading] = useState(false);
  const [salesError, setSalesError] = useState('');
  const [editingPointId, setEditingPointId] = useState(null);
  const [pointForm, setPointForm] = useState({ nom: '', adresse: '' });
  /** productId -> pointId sélectionné pour associer un point au produit */
  const [addPointForProduct, setAddPointForProduct] = useState({});

  //  CHARGER LES UTILISATEURS AU MONTAGE
  useEffect(() => {
    const storedUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    setAllUsers(storedUsers);
  }, []);

  const fetchPendingProducts = async () => {
    setProductsError('');
    setProductsLoading(true);
    try {
      const res = await fetch('/api/produits/pending');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Erreur chargement produits en attente');
      setPendingProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setProductsError(err.message || 'Erreur');
    } finally {
      setProductsLoading(false);
    }
  };

  const fetchValidatedProducts = async () => {
    setProductsError('');
    setProductsLoading(true);
    try {
      const [approvedRes, rejectedRes] = await Promise.all([
        fetch('/api/produits?status=approved'),
        fetch('/api/produits?status=rejected')
      ]);
      const approved = await approvedRes.json().catch(() => ([]));
      const rejected = await rejectedRes.json().catch(() => ([]));
      if (!approvedRes.ok) throw new Error(approved?.message || 'Erreur chargement validations');
      if (!rejectedRes.ok) throw new Error(rejected?.message || 'Erreur chargement validations');
      const merged = [...(Array.isArray(approved) ? approved : []), ...(Array.isArray(rejected) ? rejected : [])]
        .sort((a, b) => new Date(b.validatedAt || b.updatedAt || b.createdAt) - new Date(a.validatedAt || a.updatedAt || a.createdAt));
      setValidatedProducts(merged);
    } catch (err) {
      setProductsError(err.message || 'Erreur');
    } finally {
      setProductsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'products') fetchPendingProducts();
    if (activeTab === 'validations') fetchValidatedProducts();
    if (activeTab === 'sales') fetchSalesPoints();
    if (activeTab === 'reports') {
      const allMessages = JSON.parse(localStorage.getItem(MESSAGES_STORAGE_KEY) || '[]');
      const inbox = allMessages
        .filter((m) => m.toRole === 'administrateur')
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setInboxMessages(inbox);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const fetchSalesPoints = async () => {
    setSalesError('');
    setSalesLoading(true);
    try {
      const [pointsRes, productsRes] = await Promise.all([
        fetch('/api/pointDeVente'),
        fetch('/api/produits')
      ]);
      const pointsData = await pointsRes.json().catch(() => ({}));
      const productsData = await productsRes.json().catch(() => ({}));
      if (!pointsRes.ok) throw new Error(pointsData.message || 'Erreur chargement points de vente');
      if (!productsRes.ok) throw new Error(productsData.message || 'Erreur chargement produits');
      setSalesPoints(Array.isArray(pointsData) ? pointsData : []);
      setSalesProducts(Array.isArray(productsData) ? productsData : []);
    } catch (err) {
      setSalesError(err.message || 'Erreur');
    } finally {
      setSalesLoading(false);
    }
  };

  const handleAddPoint = async (e) => {
    e.preventDefault();
    if (!pointForm.nom.trim() || !pointForm.adresse.trim()) {
      alert('Veuillez renseigner nom et adresse.');
      return;
    }
    setSalesError('');
    setSalesLoading(true);
    try {
      const res = await fetch('/api/pointDeVente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: pointForm.nom.trim(), adresse: pointForm.adresse.trim() })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Erreur ajout point de vente');
      setPointForm({ nom: '', adresse: '' });
      await fetchSalesPoints();
      alert('Point de vente ajouté ✅');
    } catch (err) {
      setSalesError(err.message || 'Erreur');
    } finally {
      setSalesLoading(false);
    }
  };

  const startEditPoint = (p) => {
    setEditingPointId(p._id);
    setPointForm({ nom: p.nom || '', adresse: p.adresse || '' });
  };

  const cancelEditPoint = () => {
    setEditingPointId(null);
    setPointForm({ nom: '', adresse: '' });
  };

  const handleUpdatePoint = async (pointId) => {
    if (!pointForm.nom.trim() || !pointForm.adresse.trim()) {
      alert('Veuillez renseigner nom et adresse.');
      return;
    }
    setSalesError('');
    setSalesLoading(true);
    try {
      const res = await fetch(`/api/pointDeVente/${pointId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: pointForm.nom.trim(), adresse: pointForm.adresse.trim() })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Erreur modification point de vente');
      cancelEditPoint();
      await fetchSalesPoints();
      alert('Point de vente mis à jour ✅');
    } catch (err) {
      setSalesError(err.message || 'Erreur');
    } finally {
      setSalesLoading(false);
    }
  };

  const handleDeletePoint = async (pointId) => {
    if (!window.confirm('Supprimer ce point de vente ?')) return;
    setSalesError('');
    setSalesLoading(true);
    try {
      const res = await fetch(`/api/pointDeVente/${pointId}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Erreur suppression point de vente');
      await fetchSalesPoints();
      alert('Point de vente supprimé ❌');
    } catch (err) {
      setSalesError(err.message || 'Erreur');
    } finally {
      setSalesLoading(false);
    }
  };

  const getProductPointIds = (prod) => {
    if (!Array.isArray(prod.pointsDeVente)) return [];
    return prod.pointsDeVente
      .map((pv) => (typeof pv === 'string' ? pv : pv?._id))
      .filter(Boolean)
      .map(String);
  };

  const updateProductPointsDeVente = async (productId, newPointIds) => {
    setSalesError('');
    setSalesLoading(true);
    try {
      const res = await fetch(`/api/produits/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pointsDeVente: newPointIds })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Erreur mise à jour du produit');
      await fetchSalesPoints();
      alert('Points de vente du produit mis à jour ✅');
    } catch (err) {
      setSalesError(err.message || 'Erreur');
    } finally {
      setSalesLoading(false);
    }
  };

  const removePointFromProduct = (prod, pointId) => {
    const ids = getProductPointIds(prod).filter((id) => String(id) !== String(pointId));
    updateProductPointsDeVente(prod._id, ids);
  };

  const addPointToProduct = (prod) => {
    const selected = addPointForProduct[prod._id];
    if (!selected) {
      alert('Choisissez un point de vente à associer.');
      return;
    }
    const ids = getProductPointIds(prod);
    if (ids.includes(String(selected))) {
      alert('Ce point est déjà associé à ce produit.');
      return;
    }
    updateProductPointsDeVente(prod._id, [...ids, selected]);
    setAddPointForProduct((prev) => ({ ...prev, [prod._id]: '' }));
  };

  const handleApproveProduct = async (productId) => {
    if (!window.confirm('Accepter ce produit ?')) return;
    setProductsError('');
    setProductsLoading(true);
    try {
      const res = await fetch(`/api/produits/${productId}/approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ validatedBy: user?.id })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Erreur acceptation');
      await fetchPendingProducts();
      alert('Produit accepté ✅');
    } catch (err) {
      setProductsError(err.message || 'Erreur');
    } finally {
      setProductsLoading(false);
    }
  };

  const handleRejectProduct = async (productId) => {
    if (!window.confirm('Rejeter (supprimer) ce produit ?')) return;
    setProductsError('');
    setProductsLoading(true);
    try {
      const res = await fetch(`/api/produits/${productId}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ validatedBy: user?.id })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Erreur rejet');
      await fetchPendingProducts();
      alert('Produit rejeté ❌');
    } catch (err) {
      setProductsError(err.message || 'Erreur');
    } finally {
      setProductsLoading(false);
    }
  };

  //  FILTRER LES UTILISATEURS
  const filteredUsers = allUsers.filter(u => {
    const matchesSearch = 
      u.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    
    return matchesSearch && matchesRole;
  });

  //  STATISTIQUES PAR RÔLE
  const statsByRole = {
    total: allUsers.length,
    consommateur: allUsers.filter(u => u.role === 'consommateur').length,
    fournisseur: allUsers.filter(u => u.role === 'fournisseur').length,
    agent: allUsers.filter(u => u.role === 'agent').length,
    administrateur: allUsers.filter(u => u.role === 'administrateur').length
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  //  SUPPRIMER UN UTILISATEUR
  const handleDeleteUser = (userId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      const updatedUsers = allUsers.filter(u => u.id !== userId);
      setAllUsers(updatedUsers);
      localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
      alert('Utilisateur supprimé avec succès !');
      setShowUserModal(false);
    }
  };

  // 🔴 BLOQUER/DÉBLOQUER UN UTILISATEUR
  const handleToggleBlock = (userId) => {
    const updatedUsers = allUsers.map(u => {
      if (u.id === userId) {
        return { ...u, isBlocked: !u.isBlocked };
      }
      return u;
    });
    setAllUsers(updatedUsers);
    localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
    alert('Statut de l\'utilisateur mis à jour !');
  };

  // 🔴 VOIR LES DÉTAILS D'UN UTILISATEUR
  const handleViewUser = (user) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const stats = [
    { title: 'Total Utilisateurs', value: statsByRole.total.toString(), change: '+12%', color: '#f59e0b', icon: '👥', trend: 'up' },
    { title: 'Consommateurs', value: statsByRole.consommateur.toString(), change: '+18%', color: '#10b981', icon: '🛒', trend: 'up' },
    { title: 'Fournisseurs', value: statsByRole.fournisseur.toString(), change: '+5%', color: '#3b82f6', icon: '🏭', trend: 'up' },
    { title: 'Agents', value: statsByRole.agent.toString(), change: '+3%', color: '#8b5cf6', icon: '👮', trend: 'up' },
  ];

  const trafficData = [
    { label: 'Consommateurs', value: statsByRole.consommateur, color: '#10b981', total: statsByRole.total },
    { label: 'Fournisseurs', value: statsByRole.fournisseur, color: '#3b82f6', total: statsByRole.total },
    { label: 'Agents', value: statsByRole.agent, color: '#8b5cf6', total: statsByRole.total },
    { label: 'Administrateurs', value: statsByRole.administrateur, color: '#f59e0b', total: statsByRole.total },
  ];

  return (
    <div style={styles.layout}>
      {/* SIDEBAR */}
      <aside style={styles.sidebar}>
        <div style={styles.logoContainer}>
          <span style={styles.logoIcon}>🛡️</span>
          <h2 style={styles.logoText}>AdminPanel</h2>
        </div>
        
        <nav style={styles.nav}>
          <NavItem 
            icon="📊" 
            label="Vue d'ensemble" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <NavItem 
            icon="👥" 
            label="Utilisateurs" 
            active={activeTab === 'users'} 
            onClick={() => setActiveTab('users')}
            badge={statsByRole.total.toString()}
          />
          <NavItem 
            icon="📦" 
            label="Produits" 
            active={activeTab === 'products'} 
            onClick={() => setActiveTab('products')} 
          />
          <NavItem 
            icon="✅" 
            label="Validations" 
            active={activeTab === 'validations'} 
            onClick={() => setActiveTab('validations')} 
          />
          <NavItem 
            icon="🏪" 
            label="Points de vente" 
            active={activeTab === 'sales'} 
            onClick={() => setActiveTab('sales')} 
          />
          <NavItem 
            icon="📈" 
            label="Rapports" 
            active={activeTab === 'reports'} 
            onClick={() => setActiveTab('reports')} 
          />
        </nav>

        <div style={styles.sidebarFooter}>
          <div style={styles.userInfoSmall}>
            <div style={styles.avatarSmall}>{user?.nom?.[0]?.toUpperCase() || 'A'}</div>
            <div style={styles.userInfoText}>
              <span style={styles.userNameSmall}>{user?.nom || 'Admin'}</span>
              <span style={styles.userRoleSmall}>Administrateur</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            style={styles.logoutBtnSmall}
          >
            🚪
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main style={styles.mainContent}>
        {/* Header */}
        <header style={styles.header}>
          <div>
            <h1 style={styles.headerTitle}>
              {activeTab === 'dashboard' ? 'Tableau de bord' : 
               activeTab === 'users' ? 'Gestion des Utilisateurs' : 
               `Gestion : ${activeTab}`}
            </h1>
            <p style={styles.headerSubtitle}>
              {activeTab === 'dashboard' ? 'Bienvenue, voici ce qui se passe aujourd hui.' : 
               activeTab === 'users' ? 'Gérez tous les utilisateurs de la plateforme.' : 
               'Le contenu de gestion s\'affichera ici.'}
            </p>
          </div>
          <div style={styles.headerActions}>
            <button style={styles.notificationBtn}>
              🔔 
              <span style={styles.badge}>3</span>
            </button>
            <button 
              onClick={handleLogout}
              style={styles.logoutBtnHeader}
            >
              🚪 Déconnexion
            </button>
          </div>
        </header>

        {/* TAB: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <>
            {/* STATS CARDS */}
            <div style={styles.statsGrid}>
              {stats.map((stat, index) => (
                <div key={index} style={styles.statCard}>
                  <div style={styles.statHeader}>
                    <div>
                      <p style={styles.statTitle}>{stat.title}</p>
                      <h3 style={styles.statValue}>{stat.value}</h3>
                    </div>
                    <div style={{...styles.statIconBox, backgroundColor: `${stat.color}20`}}>
                      <span style={{fontSize: '24px'}}>{stat.icon}</span>
                    </div>
                  </div>
                  <div style={{...styles.statFooter, backgroundColor: stat.color}}>
                    <span style={styles.statChange}>
                      {stat.change} {stat.trend === 'up' ? '↗' : '↘'}
                    </span>
                    <span style={styles.statLabel}>depuis le mois dernier</span>
                  </div>
                </div>
              ))}
            </div>

            {/* CHARTS SECTION */}
            <div style={styles.chartsGrid}>
              {/* Chart 1: Activity Graph */}
              <div style={styles.chartCard}>
                <div style={styles.cardHeader}>
                  <h3 style={styles.cardTitle}>Activité des Utilisateurs</h3>
                  <select style={styles.select}>
                    <option>Cette semaine</option>
                    <option>Ce mois</option>
                  </select>
                </div>
                <div style={styles.graphContainer}>
                  <svg viewBox="0 0 500 150" style={styles.svgGraph}>
                    <path d="M0,100 C100,50 200,120 300,80 C400,40 500,90 500,20" fill="none" stroke="#3b82f6" strokeWidth="3" />
                    <path d="M0,100 C100,50 200,120 300,80 C400,40 500,90 500,20 V150 H0 Z" fill="url(#gradient)" opacity="0.2" />
                    <defs>
                      <linearGradient id="gradient" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>

              {/* Chart 2: Donut Chart */}
              <div style={styles.chartCard}>
                <div style={styles.cardHeader}>
                  <h3 style={styles.cardTitle}>Répartition des Rôles</h3>
                </div>
                <div style={styles.donutContainer}>
                  <div style={styles.donutChart}>
                    <svg viewBox="0 0 36 36" style={styles.svgDonut}>
                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#eee" strokeWidth="3" />
                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray={`${(statsByRole.consommateur / statsByRole.total) * 100}, 100`} />
                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#3b82f6" strokeWidth="3" strokeDasharray={`${(statsByRole.fournisseur / statsByRole.total) * 100}, 100`} strokeDashoffset={`-${(statsByRole.consommateur / statsByRole.total) * 100}`} />
                    </svg>
                    <div style={styles.donutCenter}>
                      <span style={styles.donutValue}>{statsByRole.total}</span>
                      <span style={styles.donutLabel}>Total</span>
                    </div>
                  </div>
                  <div style={styles.legend}>
                    {trafficData.map((item, idx) => (
                      <div key={idx} style={styles.legendItem}>
                        <span style={{...styles.dot, backgroundColor: item.color}}></span>
                        {item.label} ({item.value})
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chart 3: Progress Bars */}
              <div style={styles.chartCard}>
                <div style={styles.cardHeader}>
                  <h3 style={styles.cardTitle}>État du Système</h3>
                </div>
                <div style={styles.trafficList}>
                  {trafficData.map((item, idx) => (
                    <div key={idx} style={styles.trafficItem}>
                      <div style={styles.trafficHeader}>
                        <span style={styles.trafficLabel}>{item.label}</span>
                        <span style={styles.trafficValue}>{item.value}</span>
                      </div>
                      <div style={styles.progressBarBg}>
                        <div 
                          style={{
                            ...styles.progressBarFill, 
                            width: `${statsByRole.total > 0 ? (item.value / statsByRole.total) * 100 : 0}%`, 
                            backgroundColor: item.color
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* TAB: UTILISATEURS */}
        {activeTab === 'users' && (
          <div style={styles.usersContainer}>
            {/* Filtres et Recherche */}
            <div style={styles.usersHeader}>
              <div style={styles.searchBox}>
                <span style={styles.searchIcon}>🔍</span>
                <input
                  type="text"
                  placeholder="Rechercher par nom, prénom ou email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={styles.searchInput}
                />
              </div>
              
              <div style={styles.filterBox}>
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  style={styles.filterSelect}
                >
                  <option value="all">Tous les rôles</option>
                  <option value="consommateur">Consommateurs</option>
                  <option value="fournisseur">Fournisseurs</option>
                  <option value="agent">Agents</option>
                  <option value="administrateur">Administrateurs</option>
                </select>
              </div>
            </div>

            {/* Stats Rapides */}
            <div style={styles.quickStats}>
              <div style={styles.quickStatCard}>
                <span style={styles.quickStatIcon}>🛒</span>
                <div>
                  <span style={styles.quickStatValue}>{statsByRole.consommateur}</span>
                  <span style={styles.quickStatLabel}>Consommateurs</span>
                </div>
              </div>
              <div style={styles.quickStatCard}>
                <span style={styles.quickStatIcon}>🏭</span>
                <div>
                  <span style={styles.quickStatValue}>{statsByRole.fournisseur}</span>
                  <span style={styles.quickStatLabel}>Fournisseurs</span>
                </div>
              </div>
              <div style={styles.quickStatCard}>
                <span style={styles.quickStatIcon}>👮</span>
                <div>
                  <span style={styles.quickStatValue}>{statsByRole.agent}</span>
                  <span style={styles.quickStatLabel}>Agents</span>
                </div>
              </div>
              <div style={styles.quickStatCard}>
                <span style={styles.quickStatIcon}>🛡️</span>
                <div>
                  <span style={styles.quickStatValue}>{statsByRole.administrateur}</span>
                  <span style={styles.quickStatLabel}>Admins</span>
                </div>
              </div>
            </div>

            {/* Tableau des Utilisateurs */}
            <div style={styles.tableContainer}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Utilisateur</th>
                    <th style={styles.th}>Email</th>
                    <th style={styles.th}>Rôle</th>
                    <th style={styles.th}>Date Inscription</th>
                    <th style={styles.th}>Statut</th>
                    <th style={styles.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={styles.noData}>Aucun utilisateur trouvé</td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.id} style={styles.tr}>
                        <td style={styles.td}>
                          <div style={styles.userInfo}>
                            <div style={styles.userAvatar}>
                              {u.prenom?.[0]?.toUpperCase()}{u.nom?.[0]?.toUpperCase()}
                            </div>
                            <div>
                              <div style={styles.userName}>{u.prenom} {u.nom}</div>
                            </div>
                          </div>
                        </td>
                        <td style={styles.td}>{u.email}</td>
                        <td style={styles.td}>
                          <span style={{
                            ...styles.roleBadge,
                            backgroundColor: getRoleColor(u.role)
                          }}>
                            {getRoleLabel(u.role)}
                          </span>
                        </td>
                        <td style={styles.td}>
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString('fr-FR') : 'N/A'}
                        </td>
                        <td style={styles.td}>
                          <span style={{
                            ...styles.statusBadge,
                            backgroundColor: u.isBlocked ? '#fecaca' : '#d1fae5',
                            color: u.isBlocked ? '#dc2626' : '#059669'
                          }}>
                            {u.isBlocked ? '🔒 Bloqué' : '✅ Actif'}
                          </span>
                        </td>
                        <td style={styles.td}>
                          <div style={styles.actionButtons}>
                            <button 
                              onClick={() => handleViewUser(u)}
                              style={styles.btnView}
                              title="Voir détails"
                            >
                              👁️
                            </button>
                            <button 
                              onClick={() => handleToggleBlock(u.id)}
                              style={u.isBlocked ? styles.btnUnblock : styles.btnBlock}
                              title={u.isBlocked ? 'Débloquer' : 'Bloquer'}
                            >
                              {u.isBlocked ? '🔓' : '🔒'}
                            </button>
                            <button 
                              onClick={() => handleDeleteUser(u.id)}
                              style={styles.btnDelete}
                              title="Supprimer"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: PRODUITS (en attente) */}
        {activeTab === 'products' && (
          <div style={styles.placeholderContent}>
            <div style={styles.productsHeader}>
              <div>
                <h2 style={{ margin: 0 }}>📦 Mes produits (en attente)</h2>
                <p style={{ margin: '6px 0 0', color: '#64748b' }}>
                  Produits soumis par les fournisseurs, à accepter ou rejeter.
                </p>
              </div>
              <button onClick={fetchPendingProducts} style={styles.actionButton}>
                ↻ Actualiser
              </button>
            </div>

            {productsError && <div style={styles.errorBox}>{productsError}</div>}

            {productsLoading ? (
              <div style={styles.loadingBox}>Chargement…</div>
            ) : pendingProducts.length === 0 ? (
              <div style={styles.loadingBox}>Aucun produit en attente.</div>
            ) : (
              <div style={styles.productsGrid}>
                {pendingProducts.map((p) => (
                  <div key={p._id} style={styles.productCard}>
                    <div style={styles.productCardTop}>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <div style={styles.productThumb}>
                          {p.image ? (
                            <img src={p.image} alt={p.nom} style={styles.productThumbImg} />
                          ) : (
                            <span style={{ fontSize: '20px' }}>📦</span>
                          )}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={styles.productTitle}>{p.nom}</div>
                          <div style={styles.productSub}>
                            Code-barre: {p.code_barre || '—'} • Origine: {p.origine || '—'}
                          </div>
                          <div style={styles.productSub}>
                            Fournisseur: {p.createdBy ? `${p.createdBy.prenom || ''} ${p.createdBy.nom || ''}`.trim() : '—'}
                          </div>
                        </div>
                      </div>
                      <span style={styles.pendingBadge}>⏳ En attente</span>
                    </div>

                    {p.description ? <p style={styles.productDesc}>{p.description}</p> : null}

                    <div style={styles.productMetaRow}>
                      <div style={styles.metaBlock}>
                        <div style={styles.metaLabel}>Ingrédients</div>
                        <div style={styles.metaValue}>
                          {Array.isArray(p.ingredients) && p.ingredients.length > 0
                            ? p.ingredients.map((i) => i.nom || '').filter(Boolean).join(', ')
                            : '—'}
                        </div>
                      </div>
                      <div style={styles.metaBlock}>
                        <div style={styles.metaLabel}>Points de vente</div>
                        <div style={styles.metaValue}>
                          {Array.isArray(p.pointsDeVente) && p.pointsDeVente.length > 0
                            ? p.pointsDeVente.map((pv) => pv.nom || '').filter(Boolean).join(', ')
                            : '—'}
                        </div>
                      </div>
                    </div>

                    <div style={styles.productActionsRow}>
                      <button
                        onClick={() => handleApproveProduct(p._id)}
                        style={{ ...styles.btnAction, backgroundColor: '#10b981' }}
                        disabled={productsLoading}
                      >
                        ✅ Accepter
                      </button>
                      <button
                        onClick={() => handleRejectProduct(p._id)}
                        style={{ ...styles.btnAction, backgroundColor: '#ef4444' }}
                        disabled={productsLoading}
                      >
                        🗑️ Rejeter
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: VALIDATIONS (acceptés/rejetés) */}
        {activeTab === 'validations' && (
          <div style={styles.placeholderContent}>
            <div style={styles.productsHeader}>
              <div>
                <h2 style={{ margin: 0 }}>✅ Validations</h2>
                <p style={{ margin: '6px 0 0', color: '#64748b' }}>
                  Historique des produits acceptés et rejetés.
                </p>
              </div>
              <button onClick={fetchValidatedProducts} style={styles.actionButton}>
                ↻ Actualiser
              </button>
            </div>

            {productsError && <div style={styles.errorBox}>{productsError}</div>}

            {productsLoading ? (
              <div style={styles.loadingBox}>Chargement…</div>
            ) : validatedProducts.length === 0 ? (
              <div style={styles.loadingBox}>Aucune validation pour le moment.</div>
            ) : (
              <div style={styles.tableContainer}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Produit</th>
                      <th style={styles.th}>Statut</th>
                      <th style={styles.th}>Validé le</th>
                      <th style={styles.th}>Validé par</th>
                    </tr>
                  </thead>
                  <tbody>
                    {validatedProducts.map((p) => (
                      <tr key={p._id} style={styles.tr}>
                        <td style={styles.td}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ ...styles.productThumb, width: 34, height: 34 }}>
                              {p.image ? <img src={p.image} alt={p.nom} style={styles.productThumbImg} /> : <span>📦</span>}
                            </div>
                            <div>
                              <div style={{ fontWeight: 700 }}>{p.nom}</div>
                              <div style={{ color: '#64748b', fontSize: '0.8rem' }}>
                                {p.code_barre || '—'} • {p.origine || '—'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td style={styles.td}>
                          <span style={{
                            ...styles.validationBadge,
                            backgroundColor: p.status === 'approved' ? '#d1fae5' : '#fee2e2',
                            color: p.status === 'approved' ? '#059669' : '#dc2626'
                          }}>
                            {p.status === 'approved' ? '✅ Accepté' : '❌ Rejeté'}
                          </span>
                        </td>
                        <td style={styles.td}>
                          {p.validatedAt ? new Date(p.validatedAt).toLocaleString('fr-FR') : '—'}
                        </td>
                        <td style={styles.td}>
                          {p.validatedBy ? `${p.validatedBy.prenom || ''} ${p.validatedBy.nom || ''}`.trim() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB: MESSAGES ADMIN */}
        {activeTab === 'reports' && (
          <div style={styles.placeholderContent}>
            <div style={styles.productsHeader}>
              <div>
                <h2 style={{ margin: 0 }}>📬 Messages reçus</h2>
                <p style={{ margin: '6px 0 0', color: '#64748b' }}>
                  Messages envoyés par les fournisseurs.
                </p>
              </div>
              <button
                onClick={() => {
                  const allMessages = JSON.parse(localStorage.getItem(MESSAGES_STORAGE_KEY) || '[]');
                  const inbox = allMessages
                    .filter((m) => m.toRole === 'administrateur')
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                  setInboxMessages(inbox);
                }}
                style={styles.actionButton}
              >
                ↻ Actualiser
              </button>
            </div>

            {inboxMessages.length === 0 ? (
              <div style={styles.loadingBox}>Aucun message reçu pour le moment.</div>
            ) : (
              <div style={styles.adminMessagesList}>
                {inboxMessages.map((m) => (
                  <div key={m.id} style={styles.adminMessageCard}>
                    <div style={styles.adminMessageHeader}>
                      <strong>{m.subject}</strong>
                      <span style={styles.adminMessageMeta}>{new Date(m.createdAt).toLocaleString('fr-FR')}</span>
                    </div>
                    <p style={styles.adminMessageText}>{m.content}</p>
                    <small style={styles.adminMessageMeta}>De: {m.fromName || 'Fournisseur'}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: POINTS DE VENTE */}
        {activeTab === 'sales' && (
          <div style={styles.placeholderContent}>
            <div style={styles.productsHeader}>
              <div>
                <h2 style={{ margin: 0 }}>🏪 Points de vente</h2>
                <p style={{ margin: '6px 0 0', color: '#64748b' }}>
                  Gérer les points de vente ajoutés par fournisseur/agent.
                </p>
              </div>
              <button onClick={fetchSalesPoints} style={styles.actionButton}>↻ Actualiser</button>
            </div>

            {salesError && <div style={styles.errorBox}>{salesError}</div>}

            <form onSubmit={editingPointId ? (e) => { e.preventDefault(); handleUpdatePoint(editingPointId); } : handleAddPoint} style={styles.salesForm}>
              <div style={styles.salesFormGrid}>
                <input
                  type="text"
                  placeholder="Nom du point de vente"
                  value={pointForm.nom}
                  onChange={(e) => setPointForm({ ...pointForm, nom: e.target.value })}
                  style={styles.salesInput}
                  required
                />
                <input
                  type="text"
                  placeholder="Adresse"
                  value={pointForm.adresse}
                  onChange={(e) => setPointForm({ ...pointForm, adresse: e.target.value })}
                  style={styles.salesInput}
                  required
                />
                <button type="submit" style={styles.btnActionPrimary} disabled={salesLoading}>
                  {editingPointId ? '💾 Enregistrer' : '+ Ajouter'}
                </button>
                {editingPointId && (
                  <button type="button" onClick={cancelEditPoint} style={styles.btnActionSecondary}>
                    Annuler
                  </button>
                )}
              </div>
            </form>

            {salesLoading ? (
              <div style={styles.loadingBox}>Chargement…</div>
            ) : (
              <>
                <h3 style={styles.salesSectionTitle}>Liste des points de vente</h3>
                {salesPoints.length === 0 ? (
                  <div style={styles.loadingBox}>Aucun point de vente enregistré.</div>
                ) : (
                  <div style={styles.salesList}>
                    {salesPoints.map((p) => (
                      <div key={p._id} style={styles.salesCard}>
                        <div>
                          <div style={styles.salesName}>{p.nom}</div>
                          <div style={styles.salesAddress}>{p.adresse}</div>
                          <div style={styles.salesProductsText}>
                            Produits: {
                              salesProducts
                                .filter((prod) =>
                                  Array.isArray(prod.pointsDeVente) &&
                                  prod.pointsDeVente.some((pv) => {
                                    const pvId = typeof pv === 'string' ? pv : pv?._id;
                                    return String(pvId) === String(p._id);
                                  })
                                )
                                .map((prod) => prod.nom)
                                .filter(Boolean)
                                .join(', ') || 'Aucun produit lié'
                            }
                          </div>
                        </div>
                        <div style={styles.salesActions}>
                          <button type="button" onClick={() => startEditPoint(p)} style={styles.btnActionSecondary}>✏️ Modifier</button>
                          <button type="button" onClick={() => handleDeletePoint(p._id)} style={styles.btnActionDanger}>🗑️ Supprimer</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <h3 style={{ ...styles.salesSectionTitle, marginTop: '2rem' }}>
                  Par produit — points de vente associés
                </h3>
                <p style={styles.salesHelpText}>
                  Pour chaque produit, vous pouvez retirer un point (✕) ou en associer un nouveau depuis la liste.
                </p>
                {salesProducts.length === 0 ? (
                  <div style={styles.loadingBox}>Aucun produit.</div>
                ) : (
                  <div style={styles.salesByProductList}>
                    {[...salesProducts]
                      .sort((a, b) => String(a.nom || '').localeCompare(String(b.nom || ''), 'fr'))
                      .map((prod) => {
                        const linkedIds = getProductPointIds(prod);
                        return (
                          <div key={prod._id} style={styles.salesProductCard}>
                            <div style={styles.salesProductHeader}>
                              <strong style={styles.salesProductName}>{prod.nom || 'Sans nom'}</strong>
                              <span style={styles.salesProductMeta}>
                                {prod.status === 'approved' ? '✅ Validé' : prod.status === 'pending' ? '⏳ En attente' : prod.status === 'rejected' ? '❌ Rejeté' : ''}
                              </span>
                            </div>
                            <div style={styles.salesChipsRow}>
                              {linkedIds.length === 0 ? (
                                <span style={styles.salesProductsText}>Aucun point de vente associé.</span>
                              ) : (
                                linkedIds.map((pid) => {
                                  const pv = salesPoints.find((x) => String(x._id) === String(pid));
                                  return (
                                    <span key={pid} style={styles.salesChip}>
                                      {pv ? `${pv.nom} (${pv.adresse})` : pid}
                                      <button
                                        type="button"
                                        title="Retirer ce point du produit"
                                        onClick={() => removePointFromProduct(prod, pid)}
                                        style={styles.salesChipRemove}
                                      >
                                        ✕
                                      </button>
                                    </span>
                                  );
                                })
                              )}
                            </div>
                            <div style={styles.salesAssociateRow}>
                              <select
                                value={addPointForProduct[prod._id] || ''}
                                onChange={(e) =>
                                  setAddPointForProduct((prev) => ({
                                    ...prev,
                                    [prod._id]: e.target.value
                                  }))
                                }
                                style={styles.salesSelect}
                              >
                                <option value="">— Choisir un point de vente à associer —</option>
                                {salesPoints
                                  .filter((pv) => !linkedIds.includes(String(pv._id)))
                                  .map((pv) => (
                                    <option key={pv._id} value={pv._id}>
                                      {pv.nom} — {pv.adresse}
                                    </option>
                                  ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => addPointToProduct(prod)}
                                style={styles.btnActionPrimary}
                                disabled={salesLoading}
                              >
                                + Associer
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </>
            )}
          </div>
        )}

      </main>

      {/* 🔴 MODAL DÉTAILS UTILISATEUR */}
      {showUserModal && selectedUser && (
        <div style={styles.modalOverlay} onClick={() => setShowUserModal(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>👤 Détails Utilisateur</h2>
              <button onClick={() => setShowUserModal(false)} style={styles.closeBtn}>✕</button>
            </div>
            
            <div style={styles.modalBody}>
              <div style={styles.userDetailHeader}>
                <div style={styles.userDetailAvatar}>
                  {selectedUser.prenom?.[0]?.toUpperCase()}{selectedUser.nom?.[0]?.toUpperCase()}
                </div>
                <div>
                  <h3 style={styles.userDetailName}>{selectedUser.prenom} {selectedUser.nom}</h3>
                  <span style={{
                    ...styles.roleBadge,
                    backgroundColor: getRoleColor(selectedUser.role),
                    marginTop: '0.5rem',
                    display: 'inline-block'
                  }}>
                    {getRoleLabel(selectedUser.role)}
                  </span>
                </div>
              </div>

              <div style={styles.detailGrid}>
                <div style={styles.detailItem}>
                  <label style={styles.detailLabel}>Email</label>
                  <p style={styles.detailValue}>{selectedUser.email}</p>
                </div>
                <div style={styles.detailItem}>
                  <label style={styles.detailLabel}>Téléphone</label>
                  <p style={styles.detailValue}>{selectedUser.telephone || 'N/A'}</p>
                </div>
                <div style={styles.detailItem}>
                  <label style={styles.detailLabel}>Adresse</label>
                  <p style={styles.detailValue}>{selectedUser.adresse || 'N/A'}</p>
                </div>
                <div style={styles.detailItem}>
                  <label style={styles.detailLabel}>Date Inscription</label>
                  <p style={styles.detailValue}>
                    {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString('fr-FR') : 'N/A'}
                  </p>
                </div>
                <div style={styles.detailItem}>
                  <label style={styles.detailLabel}>Statut</label>
                  <p style={styles.detailValue}>
                    <span style={{
                      ...styles.statusBadge,
                      backgroundColor: selectedUser.isBlocked ? '#fecaca' : '#d1fae5',
                      color: selectedUser.isBlocked ? '#dc2626' : '#059669',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '0.375rem',
                      fontSize: '0.875rem'
                    }}>
                      {selectedUser.isBlocked ? '🔒 Bloqué' : '✅ Actif'}
                    </span>
                  </p>
                </div>
                <div style={styles.detailItem}>
                  <label style={styles.detailLabel}>ID Utilisateur</label>
                  <p style={styles.detailValue}>{selectedUser.id}</p>
                </div>
              </div>

              <div style={styles.modalActions}>
                <button 
                  onClick={() => handleToggleBlock(selectedUser.id)}
                  style={selectedUser.isBlocked ? styles.modalBtnUnblock : styles.modalBtnBlock}
                >
                  {selectedUser.isBlocked ? '🔓 Débloquer' : '🔒 Bloquer'}
                </button>
                <button 
                  onClick={() => handleDeleteUser(selectedUser.id)}
                  style={styles.modalBtnDelete}
                >
                  🗑️ Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 🔴 Helper Functions
const getRoleColor = (role) => {
  const colors = {
    'consommateur': '#10b981',
    'fournisseur': '#3b82f6',
    'agent': '#8b5cf6',
    'administrateur': '#f59e0b'
  };
  return colors[role] || '#6b7280';
};

const getRoleLabel = (role) => {
  const labels = {
    'consommateur': '🛒 Consommateur',
    'fournisseur': '🏭 Fournisseur',
    'agent': '👮 Agent',
    'administrateur': '🛡️ Admin'
  };
  return labels[role] || role;
};

// NavItem Component
const NavItem = ({ icon, label, active, onClick, badge }) => (
  <button 
    onClick={onClick}
    style={{
      ...styles.navItem,
      backgroundColor: active ? 'rgba(255,255,255,0.1)' : 'transparent',
      borderLeft: active ? '4px solid #3b82f6' : '4px solid transparent'
    }}
  >
    <span style={styles.navIcon}>{icon}</span>
    <span style={styles.navLabel}>{label}</span>
    {badge && <span style={styles.navBadge}>{badge}</span>}
  </button>
);

// 🎨 STYLES
const styles = {
  layout: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#f3f4f6',
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif'
  },
  sidebar: {
    width: '230px',
    backgroundColor: '#1e293b',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    padding: '1.5rem',
    position: 'fixed',
    height: '100vh',
    left: 0,
    top: 0,
    zIndex: 10
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '2.5rem',
    paddingLeft: '0.5rem'
  },
  logoIcon: { fontSize: '1.75rem' },
  logoText: { fontSize: '1.25rem', fontWeight: '700', margin: 0 },
  nav: { flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.75rem 1rem',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    border: 'none',
    color: '#94a3b8',
    fontWeight: '500',
    transition: 'all 0.2s',
    position: 'relative',
    width: '100%',
    textAlign: 'left'
  },
  navIcon: { marginRight: '0.75rem', fontSize: '1.2rem' },
  navLabel: { flex: 1 },
  navBadge: {
    backgroundColor: '#ef4444',
    color: 'white',
    fontSize: '0.7rem',
    padding: '0.15rem 0.5rem',
    borderRadius: '1rem',
    fontWeight: '700'
  },
  sidebarFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: '1rem',
    borderTop: '1px solid #334155',
    marginTop: 'auto'
  },
  userInfoSmall: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  avatarSmall: {
    width: '36px', height: '36px',
    backgroundColor: '#3b82f6',
    borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: '700', fontSize: '0.875rem'
  },
  userInfoText: { display: 'flex', flexDirection: 'column' },
  userNameSmall: { fontSize: '0.875rem', fontWeight: '600', color: 'white' },
  userRoleSmall: { fontSize: '0.75rem', color: '#94a3b8' },
  logoutBtnSmall: {
    background: 'transparent',
    border: '1px solid #334155',
    color: '#94a3b8',
    cursor: 'pointer',
    fontSize: '0.875rem',
    padding: '0.5rem 0.75rem',
    borderRadius: '0.375rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
    transition: 'all 0.2s'
  },
  mainContent: {
    flex: 1,
    marginLeft: '260px',
    padding: '2rem',
    overflowY: 'auto'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem'
  },
  headerTitle: { fontSize: '1.5rem', fontWeight: '700', color: '#1e293b', margin: '0 0 0.25rem 0' },
  headerSubtitle: { color: '#64748b', margin: 0 },
  headerActions: { display: 'flex', gap: '1rem', alignItems: 'center' },
  notificationBtn: {
    position: 'relative',
    background: 'white',
    border: '1px solid #e2e8f0',
    padding: '0.5rem 0.75rem',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    fontSize: '1.2rem'
  },
  badge: {
    position: 'absolute',
    top: '-5px',
    right: '-5px',
    backgroundColor: '#ef4444',
    color: 'white',
    fontSize: '0.65rem',
    padding: '0.15rem 0.35rem',
    borderRadius: '50%',
    border: '2px solid white'
  },
  logoutBtnHeader: {
    backgroundColor: '#e2e8f0',
    color: '#1e293b',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '0.875rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
    transition: 'all 0.2s'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem'
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    padding: '1.5rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    height: '140px'
  },
  statHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  statTitle: { color: '#64748b', fontSize: '0.875rem', margin: '0 0 0.5rem 0', fontWeight: '500' },
  statValue: { fontSize: '1.75rem', fontWeight: '700', color: '#1e293b', margin: 0 },
  statIconBox: {
    width: '48px', height: '48px',
    borderRadius: '0.75rem',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  statFooter: {
    padding: '0.75rem',
    borderRadius: '0.5rem',
    color: 'white',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '1rem'
  },
  statChange: { fontWeight: '700', fontSize: '0.875rem' },
  statLabel: { fontSize: '0.75rem', opacity: 0.9 },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1.5rem'
  },
  chartCard: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    padding: '1.5rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem'
  },
  cardTitle: { fontSize: '1.125rem', fontWeight: '700', color: '#1e293b', margin: 0 },
  select: {
    padding: '0.35rem 0.75rem',
    borderRadius: '0.375rem',
    border: '1px solid #e2e8f0',
    backgroundColor: '#f8fafc',
    color: '#64748b',
    cursor: 'pointer'
  },
  graphContainer: {
    position: 'relative',
    height: '200px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end'
  },
  svgGraph: { width: '100%', height: '150px' },
  svgDonut: { transform: 'rotate(-90deg)', width: '100%', height: '100%' },
  donutContainer: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
  donutChart: { position: 'relative', width: '150px', height: '150px' },
  donutCenter: {
    position: 'absolute',
    top: '50%', left: '50%',
    transform: 'translate(-50%, -50%)',
    textAlign: 'center'
  },
  donutValue: { display: 'block', fontSize: '1.5rem', fontWeight: '700', color: '#1e293b' },
  donutLabel: { fontSize: '0.75rem', color: '#64748b' },
  legend: { marginTop: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' },
  legendItem: { display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', color: '#64748b' },
  dot: { width: '10px', height: '10px', borderRadius: '50%' },
  trafficList: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  trafficItem: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  trafficHeader: { display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' },
  trafficLabel: { color: '#64748b', fontWeight: '500' },
  trafficValue: { color: '#1e293b', fontWeight: '700' },
  progressBarBg: {
    width: '100%', height: '8px',
    backgroundColor: '#f1f5f9',
    borderRadius: '4px',
    overflow: 'hidden'
  },
  progressBarFill: { height: '100%', borderRadius: '4px', transition: 'width 1s ease-in-out' },
  
  // 🔴 Styles pour la gestion des utilisateurs
  usersContainer: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    padding: '1.5rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
  },
  usersHeader: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1.5rem',
    flexWrap: 'wrap'
  },
  searchBox: {
    flex: 1,
    minWidth: '250px',
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '0.5rem',
    padding: '0.5rem 1rem'
  },
  searchIcon: { marginRight: '0.5rem', fontSize: '1rem' },
  searchInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    fontSize: '0.875rem'
  },
  filterBox: {
    minWidth: '200px'
  },
  filterSelect: {
    width: '100%',
    padding: '0.5rem 1rem',
    border: '1px solid #e2e8f0',
    borderRadius: '0.5rem',
    backgroundColor: 'white',
    fontSize: '0.875rem',
    cursor: 'pointer'
  },
  quickStats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '1rem',
    marginBottom: '1.5rem'
  },
  quickStatCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '1rem',
    backgroundColor: '#f8fafc',
    borderRadius: '0.5rem',
    border: '1px solid #e2e8f0'
  },
  quickStatIcon: { fontSize: '1.5rem' },
  quickStatValue: {
    display: 'block',
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#1e293b'
  },
  quickStatLabel: {
    fontSize: '0.75rem',
    color: '#64748b'
  },
  tableContainer: {
    overflowX: 'auto'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse'
  },
  th: {
    textAlign: 'left',
    padding: '1rem',
    backgroundColor: '#f8fafc',
    color: '#64748b',
    fontSize: '0.75rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    borderBottom: '2px solid #e2e8f0'
  },
  tr: {
    borderBottom: '1px solid #e2e8f0',
    transition: 'background-color 0.2s'
  },
  td: {
    padding: '1rem',
    fontSize: '0.875rem',
    color: '#1e293b'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem'
  },
  userAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#3b82f6',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    fontSize: '0.875rem'
  },
  userName: {
    fontWeight: '600',
    color: '#1e293b'
  },
  roleBadge: {
    padding: '0.25rem 0.75rem',
    borderRadius: '1rem',
    fontSize: '0.75rem',
    fontWeight: '600',
    color: 'white'
  },
  statusBadge: {
    padding: '0.25rem 0.75rem',
    borderRadius: '0.375rem',
    fontSize: '0.75rem',
    fontWeight: '500'
  },
  actionButtons: {
    display: 'flex',
    gap: '0.5rem'
  },
  btnView: {
    padding: '0.375rem 0.5rem',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    fontSize: '0.875rem'
  },
  btnBlock: {
    padding: '0.375rem 0.5rem',
    backgroundColor: '#f59e0b',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    fontSize: '0.875rem'
  },
  btnUnblock: {
    padding: '0.375rem 0.5rem',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    fontSize: '0.875rem'
  },
  btnDelete: {
    padding: '0.375rem 0.5rem',
    backgroundColor: '#ef4444',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    fontSize: '0.875rem'
  },
  noData: {
    textAlign: 'center',
    padding: '3rem',
    color: '#64748b',
    fontStyle: 'italic'
  },
  placeholderContent: {
    backgroundColor: 'white',
    padding: '3rem',
    borderRadius: '1rem',
    textAlign: 'center',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
  },
  productsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '1rem',
    marginBottom: '1.5rem',
    textAlign: 'left'
  },
  loadingBox: {
    marginTop: '1rem',
    padding: '1.25rem',
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '0.75rem',
    color: '#64748b',
    textAlign: 'left'
  },
  errorBox: {
    marginTop: '1rem',
    padding: '1rem 1.25rem',
    backgroundColor: '#fee2e2',
    border: '1px solid #fecaca',
    borderRadius: '0.75rem',
    color: '#991b1b',
    textAlign: 'left'
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '1rem',
    marginTop: '1rem',
    textAlign: 'left'
  },
  productCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '1rem',
    padding: '1.25rem',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
  },
  productCardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' },
  productThumb: {
    width: '48px',
    height: '48px',
    borderRadius: '0.75rem',
    border: '1px solid #e2e8f0',
    backgroundColor: '#f8fafc',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0
  },
  productThumbImg: { width: '100%', height: '100%', objectFit: 'cover' },
  productTitle: { fontWeight: '800', color: '#0f172a', fontSize: '1rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '360px' },
  productSub: { color: '#64748b', fontSize: '0.8rem', marginTop: '3px' },
  pendingBadge: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
    padding: '0.25rem 0.75rem',
    borderRadius: '999px',
    fontSize: '0.75rem',
    fontWeight: '800',
    whiteSpace: 'nowrap'
  },
  productDesc: { marginTop: '0.75rem', color: '#334155', fontSize: '0.9rem', lineHeight: 1.5 },
  productMetaRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.75rem' },
  metaBlock: { backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '0.75rem', padding: '0.75rem' },
  metaLabel: { fontSize: '0.7rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' },
  metaValue: { marginTop: '0.35rem', color: '#0f172a', fontSize: '0.85rem' },
  productActionsRow: { display: 'flex', gap: '0.75rem', marginTop: '1rem' },
  btnAction: {
    flex: 1,
    padding: '0.75rem 1rem',
    color: 'white',
    border: 'none',
    borderRadius: '0.75rem',
    cursor: 'pointer',
    fontWeight: '800'
  },
  validationBadge: {
    padding: '0.25rem 0.75rem',
    borderRadius: '999px',
    fontSize: '0.75rem',
    fontWeight: '800',
    whiteSpace: 'nowrap',
    display: 'inline-block'
  },
  adminMessagesList: { display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '1rem', textAlign: 'left' },
  adminMessageCard: { backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '0.75rem', padding: '1rem' },
  adminMessageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' },
  adminMessageMeta: { color: '#64748b', fontSize: '0.8rem' },
  adminMessageText: { marginTop: '8px', marginBottom: '8px', color: '#1e293b', whiteSpace: 'pre-wrap' },
  salesForm: {
    marginTop: '1rem',
    marginBottom: '1rem',
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '0.75rem',
    padding: '1rem'
  },
  salesFormGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr auto auto',
    gap: '0.75rem',
    alignItems: 'center'
  },
  salesInput: {
    padding: '0.75rem',
    borderRadius: '0.5rem',
    border: '1px solid #cbd5e1',
    backgroundColor: 'white',
    fontSize: '0.9rem'
  },
  salesList: { display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' },
  salesCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
    border: '1px solid #e2e8f0',
    borderRadius: '0.75rem',
    padding: '0.9rem 1rem',
    backgroundColor: '#ffffff'
  },
  salesName: { fontSize: '1rem', fontWeight: '700', color: '#0f172a' },
  salesAddress: { marginTop: '0.25rem', fontSize: '0.85rem', color: '#64748b' },
  salesProductsText: { marginTop: '0.4rem', fontSize: '0.85rem', color: '#1e293b' },
  salesActions: { display: 'flex', gap: '0.5rem' },
  btnActionPrimary: {
    padding: '0.7rem 1rem',
    borderRadius: '0.5rem',
    border: 'none',
    cursor: 'pointer',
    backgroundColor: '#16a34a',
    color: 'white',
    fontWeight: '700'
  },
  btnActionSecondary: {
    padding: '0.7rem 1rem',
    borderRadius: '0.5rem',
    border: '1px solid #cbd5e1',
    cursor: 'pointer',
    backgroundColor: 'white',
    color: '#334155',
    fontWeight: '600'
  },
  btnActionDanger: {
    padding: '0.7rem 1rem',
    borderRadius: '0.5rem',
    border: 'none',
    cursor: 'pointer',
    backgroundColor: '#ef4444',
    color: 'white',
    fontWeight: '700'
  },
  salesSectionTitle: {
    margin: '1.25rem 0 0.5rem',
    fontSize: '1.1rem',
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'left'
  },
  salesHelpText: {
    margin: '0 0 1rem',
    fontSize: '0.9rem',
    color: '#64748b',
    textAlign: 'left'
  },
  salesByProductList: { display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' },
  salesProductCard: {
    border: '1px solid #e2e8f0',
    borderRadius: '0.75rem',
    padding: '1rem',
    backgroundColor: '#fafafa',
    textAlign: 'left'
  },
  salesProductHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' },
  salesProductName: { fontSize: '1rem', color: '#0f172a' },
  salesProductMeta: { fontSize: '0.8rem', color: '#64748b' },
  salesChipsRow: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem', alignItems: 'center' },
  salesChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
    padding: '0.35rem 0.6rem',
    backgroundColor: '#e0f2fe',
    borderRadius: '999px',
    fontSize: '0.8rem',
    color: '#0c4a6e'
  },
  salesChipRemove: {
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    fontSize: '0.85rem',
    padding: '0 0.15rem',
    color: '#dc2626'
  },
  salesAssociateRow: { display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap', alignItems: 'center' },
  salesSelect: {
    flex: 1,
    minWidth: '220px',
    padding: '0.6rem',
    borderRadius: '0.5rem',
    border: '1px solid #cbd5e1',
    fontSize: '0.9rem'
  },
  actionButton: {
    marginTop: '1rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    fontWeight: '600'
  },
  
  // 🔴 Modal Styles
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    padding: '2rem',
    width: '90%',
    maxWidth: '600px',
    maxHeight: '85vh',
    overflowY: 'auto'
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem'
  },
  modalTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#1e293b',
    margin: 0
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    color: '#64748b'
  },
  modalBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  userDetailHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1.5rem',
    backgroundColor: '#f8fafc',
    borderRadius: '0.5rem'
  },
  userDetailAvatar: {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    backgroundColor: '#3b82f6',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '1.25rem'
  },
  userDetailName: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#1e293b',
    margin: 0
  },
  detailGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem'
  },
  detailItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem'
  },
  detailLabel: {
    fontSize: '0.75rem',
    color: '#64748b',
    fontWeight: '500'
  },
  detailValue: {
    fontSize: '0.875rem',
    color: '#1e293b',
    margin: 0
  },
  modalActions: {
    display: 'flex',
    gap: '1rem',
    paddingTop: '1rem',
    borderTop: '1px solid #e2e8f0'
  },
  modalBtnBlock: {
    flex: 1,
    padding: '0.75rem',
    backgroundColor: '#f59e0b',
    color: 'white',
    border: 'none',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    fontWeight: '600'
  },
  modalBtnUnblock: {
    flex: 1,
    padding: '0.75rem',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    fontWeight: '600'
  },
  modalBtnDelete: {
    flex: 1,
    padding: '0.75rem',
    backgroundColor: '#ef4444',
    color: 'white',
    border: 'none',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    fontWeight: '600'
  }
};

export default AdminDashboard;