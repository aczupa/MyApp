using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyApp.api.Data;
using MyApp.api.Models;
using MyApp.api.Models.DTOs;

namespace MyApp.api.Controllers
{
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class UtilisateurController : ControllerBase
    {
        private const string RoleCoworker = "Coworker";

        private readonly AppDbContext _context;
        private readonly UserManager<IdentityUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;

        public UtilisateurController(
            AppDbContext context,
            UserManager<IdentityUser> userManager,
            RoleManager<IdentityRole> roleManager)
        {
            _context = context;
            _userManager = userManager;
            _roleManager = roleManager;
        }

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var admins = (await _userManager.GetUsersInRoleAsync("Admin"))
                .Select(u => u.Id)
                .ToHashSet();

            var coworkers = await _context.Coworkers.ToDictionaryAsync(w => w.UserId);
            var users = await _userManager.Users.OrderBy(u => u.Email).ToListAsync();

            return Ok(users.Select(u =>
            {
                coworkers.TryGetValue(u.Id, out var w);

                return new
                {
                    u.Id,
                    u.Email,
                    IsAdmin = admins.Contains(u.Id),
                    CoworkerId = w?.Id,
                    CoworkerNom = w?.Nom
                };
            }));
        }

        [HttpPut("{userId}/coworker")]
        public async Task<IActionResult> DefinirCoworker(
    string userId,
    CoworkerDto dto)
        {
            var user = await _userManager.FindByIdAsync(userId);

            if (user == null)
                return NotFound();

            var nom = dto.Nom?.Trim();

            if (string.IsNullOrWhiteSpace(nom))
                return BadRequest("Le nom du coworker est obligatoire.");

            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            if (!await _roleManager.RoleExistsAsync(RoleCoworker))
            {
                var roleResult = await _roleManager.CreateAsync(
                    new IdentityRole(RoleCoworker));

                if (!roleResult.Succeeded)
                    return BadRequest(roleResult.Errors);
            }

            if (!await _userManager.IsInRoleAsync(user, RoleCoworker))
            {
                var result = await _userManager.AddToRoleAsync(
                    user, RoleCoworker);

                if (!result.Succeeded)
                    return BadRequest(result.Errors);
            }

            var coworker = await _context.Coworkers
                .FirstOrDefaultAsync(w => w.UserId == userId);

            if (coworker == null)
            {
                _context.Coworkers.Add(new Coworker
                {
                    Nom = nom,
                    UserId = userId
                });
            }
            else
            {
                coworker.Nom = nom;
            }

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return NoContent();
        }

        [HttpDelete("{userId}/coworker")]
        public async Task<IActionResult> RetirerCoworker(string userId)
        {
            var user = await _userManager.FindByIdAsync(userId);

            if (user == null)
                return NotFound();

            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            if (await _userManager.IsInRoleAsync(user, RoleCoworker))
            {
                var result = await _userManager.RemoveFromRoleAsync(
                    user, RoleCoworker);

                if (!result.Succeeded)
                    return BadRequest(result.Errors);
            }

            var coworker = await _context.Coworkers
                .FirstOrDefaultAsync(w => w.UserId == userId);

            if (coworker != null)
            {
                _context.Coworkers.Remove(coworker);
                await _context.SaveChangesAsync();
            }

            await transaction.CommitAsync();

            return NoContent();
        }
    }
}