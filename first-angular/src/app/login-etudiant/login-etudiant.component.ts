import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-login-etudiant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login-etudiant.component.html',
  styleUrl: './login-etudiant.component.css'
})
export class LoginEtudiantComponent {

  email = '';
  password = '';
  erreur = '';
  erreurForgot: string = '';
   emailOublie: string = '';
  messageForgot: string = '';
  showForgotPassword: boolean = false;


  constructor(private api: ApiService, private router: Router) {}

seConnecter() {
  this.api.login({ email: this.email, password: this.password }).subscribe({
    next: (data: any) => {
      const user = data.utilisateur;

      // ✅ Vérifier que c'est bien un étudiant
      if (user.role !== 'etudiant') {
        this.erreur = "Accès refusé : vous n'êtes pas un étudiant";
        return;
      }

      localStorage.setItem('utilisateur', JSON.stringify(user));
      this.router.navigate(['/esp-etudiant']);
    },
    error: (err: any) => {
      if (err.error?.message === "Utilisateur introuvable") {
        this.erreur = "Aucun compte trouvé avec cet email";
      } else if (err.error?.message === "Mot de passe incorrect") {
        this.erreur = "Mot de passe incorrect";
      } else {
        this.erreur = "Erreur de connexion";
      }
    }
  });
}

envoyerMotDePasse() {
  if (!this.emailOublie) {
    this.erreurForgot = "Veuillez saisir votre email";
    return;
  }
  this.api.forgotPassword(this.emailOublie).subscribe({
    next: (data: any) => { this.messageForgot = data.message; this.erreurForgot = ''; },
    error: (err: any) => { this.erreurForgot = err.error?.message || "Email introuvable"; }
  });
}
}